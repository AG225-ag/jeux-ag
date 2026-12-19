import { DEMO_GAMES } from "@/data/games";
import {
  filterGames,
  INITIAL_DEALS_STATE,
  isTargetPriceReached,
  setPriceAlert,
  toggleSavedGame,
} from "@/domain/gameDeals";

describe("game deals", () => {
  it("filters by platform, genre, and case-insensitive query", () => {
    const result = filterGames(DEMO_GAMES, {
      query: "HADES",
      platform: "Switch",
      genre: "Action",
      sort: "discount",
    });

    expect(result.map((game) => game.id)).toEqual(["hades"]);
  });

  it("orders the best discounts first and the lowest prices when requested", () => {
    const byDiscount = filterGames(DEMO_GAMES, {
      query: "",
      platform: "Toutes",
      genre: "Tous",
      sort: "discount",
    });
    const byPrice = filterGames(DEMO_GAMES, {
      query: "",
      platform: "Toutes",
      genre: "Tous",
      sort: "price",
    });

    expect(byDiscount[0].id).toBe("ittakestwo");
    expect(byPrice[0].id).toBe("celeste");
  });

  it("saves a target once and reports when the best sample price reaches it", () => {
    const withAlert = setPriceAlert(INITIAL_DEALS_STATE, "hades", 13);
    const game = DEMO_GAMES.find((item) => item.id === "hades");

    expect(withAlert.savedGameIds).toEqual(["hades"]);
    expect(game).toBeDefined();
    expect(isTargetPriceReached(game!, 13)).toBe(true);
    expect(isTargetPriceReached(game!, 10)).toBe(false);
    expect(setPriceAlert(withAlert, "hades", 12).priceAlerts).toHaveLength(1);
  });

  it("removes the saved game and its price target together", () => {
    const saved = setPriceAlert(INITIAL_DEALS_STATE, "hades", 10);
    const removed = toggleSavedGame(saved, "hades");

    expect(removed.savedGameIds).toEqual([]);
    expect(removed.priceAlerts).toEqual([]);
  });

  it("rejects a zero or non-finite target price", () => {
    expect(() => setPriceAlert(INITIAL_DEALS_STATE, "hades", 0)).toThrow(
      "Le prix cible doit être supérieur à zéro.",
    );
    expect(() =>
      setPriceAlert(INITIAL_DEALS_STATE, "hades", Number.NaN),
    ).toThrow("Le prix cible doit être supérieur à zéro.");
  });
});
