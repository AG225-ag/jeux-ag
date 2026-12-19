import Constants from "expo-constants";
import { Platform } from "react-native";
import { GameDeal, GameOffer } from "@/data/games";

type SteamPrice = {
  currency: string;
  initial: number;
  final: number;
  discount_percent?: number;
};

type SteamFeaturedItem = {
  id: number;
  type: number;
  name: string;
  discounted: boolean;
  discount_percent: number;
  original_price: number;
  final_price: number;
  currency: string;
  large_capsule_image?: string;
  header_image?: string;
};

type SteamSearchItem = {
  id: number;
  name: string;
  type: string;
  tiny_image?: string;
  price?: SteamPrice;
};

type SteamGameDetails = {
  type?: string;
  name?: string;
  short_description?: string;
  header_image?: string;
  is_free?: boolean;
  genres?: { description: string }[];
  price_overview?: SteamPrice;
};

type SteamDetailsResponse = Record<
  string,
  { success: boolean; data?: SteamGameDetails }
>;

const STORE_URL = "https://store.steampowered.com/app";
const ACCENT = "#536B96";

function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const host =
    Platform.OS === "web" && typeof window !== "undefined"
      ? window.location.hostname
      : Constants.expoConfig?.hostUri?.split(":")[0];

  if (!host) {
    throw new Error(
      "Adresse du service AG introuvable. Configurez EXPO_PUBLIC_API_URL.",
    );
  }
  return `http://${host}:8787`;
}

async function requestJson<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`);
  } catch {
    throw new Error(
      "Le service des prix est injoignable. Lancez l’application avec npm start.",
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Réponse invalide du service des prix (${response.status}).`);
  }

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String(data.error)
        : `Le service des prix a répondu avec le code ${response.status}.`;
    throw new Error(message);
  }
  return data as T;
}

function storeUrl(id: string): string {
  return `${STORE_URL}/${encodeURIComponent(id)}?cc=fr&l=french`;
}

function makeOffer(
  priceCents: number,
  regularPriceCents: number,
  currency: string,
  id: string,
): GameOffer | null {
  if (
    !Number.isFinite(priceCents) ||
    !Number.isFinite(regularPriceCents) ||
    priceCents < 0 ||
    regularPriceCents < priceCents ||
    !/^[A-Z]{3}$/.test(currency)
  ) {
    return null;
  }
  return {
    store: "Steam",
    platform: "PC",
    price: priceCents / 100,
    regularPrice: regularPriceCents / 100,
    currency,
    url: storeUrl(id),
  };
}

function makeGame(
  values: {
    id: number;
    title: string;
    imageUrl?: string;
    priceCents?: number;
    regularPriceCents?: number;
    currency?: string;
    genre?: string;
    description?: string;
    isFree?: boolean;
  },
): GameDeal {
  const id = String(values.id);
  const offer =
    values.priceCents !== undefined &&
    values.regularPriceCents !== undefined &&
    values.currency
      ? makeOffer(
          values.priceCents,
          values.regularPriceCents,
          values.currency,
          id,
        )
      : null;

  return {
    id,
    title: values.title,
    genre: values.genre ?? "Steam",
    description: values.description ?? "",
    artwork: values.title.slice(0, 1).toUpperCase(),
    accent: ACCENT,
    imageUrl: values.imageUrl ?? null,
    offers: offer ? [offer] : [],
    isFree: values.isFree ?? false,
    updatedAt: Date.now(),
  };
}

export function normalizeFeaturedDeals(
  items: SteamFeaturedItem[],
): GameDeal[] {
  return items
    .filter(
      (item) =>
        item.type === 0 &&
        item.discounted &&
        item.discount_percent > 0,
    )
    .map((item) =>
      makeGame({
        id: item.id,
        title: item.name,
        imageUrl: item.large_capsule_image ?? item.header_image,
        priceCents: item.final_price,
        regularPriceCents: item.original_price,
        currency: item.currency,
      }),
    )
    .filter((game) => game.offers.length > 0);
}

export function normalizeSearchResults(items: SteamSearchItem[]): GameDeal[] {
  return items
    .filter((item) => item.type === "app" && item.name.trim().length > 0)
    .map((item) =>
      makeGame({
        id: item.id,
        title: item.name,
        imageUrl: item.tiny_image,
        priceCents: item.price?.final,
        regularPriceCents: item.price?.initial,
        currency: item.price?.currency,
      }),
    );
}

export async function fetchFeaturedDeals(): Promise<GameDeal[]> {
  const response = await requestJson<{
    specials?: { items?: SteamFeaturedItem[] };
  }>("/api/steam/featured");
  return normalizeFeaturedDeals(response.specials?.items ?? []);
}

export async function searchSteamGames(query: string): Promise<GameDeal[]> {
  const response = await requestJson<{ items?: SteamSearchItem[] }>(
    `/api/steam/search?q=${encodeURIComponent(query.trim())}`,
  );
  return normalizeSearchResults(response.items ?? []);
}

export async function fetchSteamGame(appId: string): Promise<GameDeal | null> {
  if (!/^\d{1,12}$/.test(appId)) return null;
  const response = await requestJson<SteamDetailsResponse>(
    `/api/steam/details?appid=${encodeURIComponent(appId)}`,
  );
  const result = response[appId];
  const data = result?.data;
  if (!result?.success || !data || data.type !== "game" || !data.name) {
    return null;
  }

  const price = data.price_overview;
  return makeGame({
    id: Number(appId),
    title: data.name,
    imageUrl: data.header_image,
    priceCents: price?.final,
    regularPriceCents: price?.initial,
    currency: price?.currency,
    genre: data.genres?.map((genre) => genre.description).join(" · ") || "Jeu PC",
    description: data.short_description ?? "",
    isFree: data.is_free ?? false,
  });
}
