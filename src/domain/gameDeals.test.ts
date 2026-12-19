import { GameDeal } from "@/data/games";
import {
  discountPercent,
  filterGames,
  INITIAL_DEALS_STATE,
  isTargetPriceReached,
  setPriceAlert,
  toggleSavedGame,
} from "@/domain/gameDeals";

function game(
  id: string,
  title: string,
  price: number,
  regularPrice: number,
  platform = "PC",
): GameDeal {
  return {
    id,
    title,
    genre: "Action",
    description: "",
    artwork: title.slice(0, 1),
    accent: "#000000",
    offers: [
      {
        store: "Steam",
        platform,
        price,
        regularPrice,
        currency: "EUR",
        url: `https://store.steampowered.com/app/${id}`,
      },
    ],
    imageUrl: null,
    isFree: false,
    updatedAt: 0,
  };
}

describe("game deals", () => {
  const games = [
    game("1145360", "Hades", 6.12, 24.5),
    game("504230", "Celeste", 4.99, 19.99),
    game("1091500", "Cyberpunk 2077", 17.99, 59.99),
  ];

  it("filters by platform, genre, and case-insensitive query", () => {
    const result = filterGames(games, {
      query: "HADES",
      platform: "PC",
      genre: "Action",
      sort: "discount",
    });

    expect(result.map((item) => item.id)).toEqual(["1145360"]);
  });

  it("orders the best discounts first and the lowest prices when requested", () => {
    const byDiscount = filterGames(games, {
      query: "",
      platform: "Toutes",
      genre: "Tous",
      sort: "discount",
    });
    const byPrice = filterGames(games, {
      query: "",
      platform: "Toutes",
      genre: "Tous",
      sort: "price",
    });

    expect(byDiscount[0].id).toBe("1145360");
    expect(byPrice[0].id).toBe("504230");
  });

  it("saves a target once and compares it with the current offer", () => {
    const withAlert = setPriceAlert(INITIAL_DEALS_STATE, "1145360", 7);

    expect(withAlert.savedGameIds).toEqual(["1145360"]);
    expect(isTargetPriceReached(games[0], 7)).toBe(true);
    expect(isTargetPriceReached(games[0], 5)).toBe(false);
    expect(setPriceAlert(withAlert, "1145360", 6).priceAlerts).toHaveLength(1);
  });

  it("removes the saved game and its price target together", () => {
    const saved = setPriceAlert(INITIAL_DEALS_STATE, "1145360", 10);
    const removed = toggleSavedGame(saved, "1145360");

    expect(removed.savedGameIds).toEqual([]);
    expect(removed.priceAlerts).toEqual([]);
  });

  it("rejects a zero or non-finite target price", () => {
    expect(() => setPriceAlert(INITIAL_DEALS_STATE, "1145360", 0)).toThrow(
      "Le prix cible doit être supérieur à zéro.",
    );
    expect(() =>
      setPriceAlert(INITIAL_DEALS_STATE, "1145360", Number.NaN),
    ).toThrow("Le prix cible doit être supérieur à zéro.");
  });

  it("does not claim a target was reached when a game has no price", () => {
    const unavailable = { ...games[0], offers: [] };
    expect(discountPercent(unavailable)).toBe(0);
    expect(isTargetPriceReached(unavailable, 10)).toBe(false);
  });
});
