import {
  normalizeFeaturedDeals,
  normalizeSearchResults,
} from "@/services/steam";

describe("Steam data normalization", () => {
  it("keeps live French discounted games and excludes non-games and full-price items", () => {
    const deals = normalizeFeaturedDeals([
      {
        id: 1145360,
        type: 0,
        name: "Hades",
        discounted: true,
        discount_percent: 75,
        original_price: 2450,
        final_price: 612,
        currency: "EUR",
        large_capsule_image: "https://cdn.example/hades.jpg",
      },
      {
        id: 1206340,
        type: 2,
        name: "Hades soundtrack",
        discounted: true,
        discount_percent: 25,
        original_price: 975,
        final_price: 731,
        currency: "EUR",
      },
      {
        id: 504230,
        type: 0,
        name: "Celeste",
        discounted: false,
        discount_percent: 0,
        original_price: 1999,
        final_price: 1999,
        currency: "EUR",
      },
    ]);

    expect(deals).toHaveLength(1);
    expect(deals[0].id).toBe("1145360");
    expect(deals[0].offers[0]).toMatchObject({
      store: "Steam",
      platform: "PC",
      price: 6.12,
      regularPrice: 24.5,
      currency: "EUR",
    });
  });

  it("preserves Steam search products without inventing a missing price", () => {
    const results = normalizeSearchResults([
      {
        id: 1145360,
        name: "Hades",
        type: "app",
        tiny_image: "https://cdn.example/hades-small.jpg",
        price: { currency: "EUR", initial: 2450, final: 612 },
      },
      { id: 1, name: "Unknown price", type: "app" },
      { id: 2, name: "Not an app", type: "sub" },
    ]);

    expect(results).toHaveLength(2);
    expect(results[0].offers[0].price).toBe(6.12);
    expect(results[1].offers).toEqual([]);
  });
});
