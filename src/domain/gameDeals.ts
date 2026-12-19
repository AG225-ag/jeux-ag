import { GameDeal } from "@/data/games";

export type DealSort = "discount" | "price";
export type PriceAlert = {
  gameId: string;
  targetPrice: number;
};

export type SavedDealsState = {
  savedGameIds: string[];
  priceAlerts: PriceAlert[];
  platformFilter: string;
  genreFilter: string;
};

export const INITIAL_DEALS_STATE: SavedDealsState = {
  savedGameIds: [],
  priceAlerts: [],
  platformFilter: "Toutes",
  genreFilter: "Tous",
};

export function bestOffer(game: GameDeal) {
  return [...game.offers].sort((a, b) => a.price - b.price)[0];
}

export function discountPercent(game: GameDeal): number {
  const best = bestOffer(game);
  if (!best || best.regularPrice <= 0) return 0;
  return Math.round((1 - best.price / best.regularPrice) * 100);
}

export function formatPrice(price: number, currency = "EUR"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

export function filterGames(
  games: GameDeal[],
  options: {
    query: string;
    platform: string;
    genre: string;
    sort: DealSort;
  },
): GameDeal[] {
  const query = options.query.trim().toLocaleLowerCase("fr");
  return games
    .filter((game) => {
      const matchesQuery =
        query.length === 0 ||
        game.title.toLocaleLowerCase("fr").includes(query) ||
        game.genre.toLocaleLowerCase("fr").includes(query);
      const matchesPlatform =
        options.platform === "Toutes" ||
        game.offers.some((offer) => offer.platform === options.platform);
      const matchesGenre = options.genre === "Tous" || game.genre === options.genre;
      return matchesQuery && matchesPlatform && matchesGenre;
    })
    .sort((a, b) => {
      if (options.sort === "price") {
        return (bestOffer(a)?.price ?? Number.POSITIVE_INFINITY) -
          (bestOffer(b)?.price ?? Number.POSITIVE_INFINITY);
      }
      return discountPercent(b) - discountPercent(a);
    });
}

export function toggleSavedGame(
  state: SavedDealsState,
  gameId: string,
): SavedDealsState {
  if (state.savedGameIds.includes(gameId)) {
    return {
      ...state,
      savedGameIds: state.savedGameIds.filter((id) => id !== gameId),
      priceAlerts: state.priceAlerts.filter((alert) => alert.gameId !== gameId),
    };
  }
  return { ...state, savedGameIds: [...state.savedGameIds, gameId] };
}

export function setPriceAlert(
  state: SavedDealsState,
  gameId: string,
  targetPrice: number,
): SavedDealsState {
  if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
    throw new Error("Le prix cible doit être supérieur à zéro.");
  }
  const priceAlerts = state.priceAlerts.filter((alert) => alert.gameId !== gameId);
  return {
    ...state,
    savedGameIds: state.savedGameIds.includes(gameId)
      ? state.savedGameIds
      : [...state.savedGameIds, gameId],
    priceAlerts: [...priceAlerts, { gameId, targetPrice }],
  };
}

export function removePriceAlert(
  state: SavedDealsState,
  gameId: string,
): SavedDealsState {
  return {
    ...state,
    priceAlerts: state.priceAlerts.filter((alert) => alert.gameId !== gameId),
  };
}

export function isTargetPriceReached(
  game: GameDeal,
  targetPrice: number,
): boolean {
  const offer = bestOffer(game);
  return offer !== undefined && offer.price <= targetPrice;
}

export function isStoredDealsState(value: unknown): value is SavedDealsState {
  if (!value || typeof value !== "object") return false;
  const state = value as Partial<SavedDealsState>;
  return (
    Array.isArray(state.savedGameIds) &&
    state.savedGameIds.every((id) => typeof id === "string") &&
    Array.isArray(state.priceAlerts) &&
    state.priceAlerts.every(
      (alert) =>
        !!alert &&
        typeof alert.gameId === "string" &&
        typeof alert.targetPrice === "number" &&
        Number.isFinite(alert.targetPrice) &&
        alert.targetPrice > 0,
    ) &&
    typeof state.platformFilter === "string" &&
    typeof state.genreFilter === "string"
  );
}
