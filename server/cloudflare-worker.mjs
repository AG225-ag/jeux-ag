const steamApi = "https://store.steampowered.com/api";
const cache = new Map();
const inFlight = new Map();

class UpstreamError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function getSteamJson(path, ttlMs) {
  const url = steamApi + "/" + path;
  const cached = cache.get(url);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const pending = inFlight.get(url);
  if (pending) return pending;

  const request = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "AG/1.0 (+https://github.com/AG225-ag/jeux-ag)",
        },
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new UpstreamError(
          response.status,
          "Steam a répondu avec le code HTTP " + response.status + ".",
        );
      }

      const data = await response.json();
      cache.set(url, { data, expiresAt: Date.now() + ttlMs });
      if (cache.size > 200) {
        const oldestKey = cache.keys().next().value;
        if (oldestKey) cache.delete(oldestKey);
      }
      return data;
    } finally {
      clearTimeout(timeout);
    }
  })();

  inFlight.set(url, request);
  try {
    return await request;
  } finally {
    inFlight.delete(url);
  }
}

function sendJson(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

async function handleRequest(request) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  if (request.method !== "GET") {
    return sendJson(405, { error: "Méthode non autorisée." });
  }

  const url = new URL(request.url);
  try {
    if (url.pathname === "/health") {
      return sendJson(200, { status: "ok" });
    }

    if (url.pathname === "/api/steam/featured") {
      const data = await getSteamJson(
        "featuredcategories/?cc=fr&l=french",
        3 * 60 * 1000,
      );
      return sendJson(200, data);
    }

    if (url.pathname === "/api/steam/search") {
      const query = url.searchParams.get("q")?.trim() ?? "";
      if (query.length < 2 || query.length > 80) {
        return sendJson(400, {
          error: "La recherche doit contenir entre 2 et 80 caractères.",
        });
      }

      const data = await getSteamJson(
        `storesearch/?${new URLSearchParams({
          term: query,
          cc: "fr",
          l: "french",
        })}`,
        60 * 1000,
      );
      return sendJson(200, data);
    }

    if (url.pathname === "/api/steam/details") {
      const appId = url.searchParams.get("appid") ?? "";
      if (!/^\d{1,12}$/.test(appId)) {
        return sendJson(400, { error: "Identifiant Steam invalide." });
      }

      const data = await getSteamJson(
        `appdetails/?${new URLSearchParams({
          appids: appId,
          cc: "fr",
          l: "french",
        })}`,
        3 * 60 * 1000,
      );
      return sendJson(200, data);
    }

    return sendJson(404, { error: "Route API introuvable." });
  } catch (error) {
    const status = error instanceof UpstreamError && error.status === 429 ? 503 : 502;
    const message =
      error instanceof Error
        ? error.message
        : "La boutique Steam est temporairement inaccessible.";
    return sendJson(status, { error: message });
  }
}

export default {
  fetch: handleRequest,
};
