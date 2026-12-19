import { createServer } from "node:http";

const port = Number(process.env.PORT ?? process.env.API_PORT ?? 8787);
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
  const url = `${steamApi}/${path}`;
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
          `Steam a répondu avec le code HTTP ${response.status}.`,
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

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(data));
}

const server = createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    sendJson(response, 204, {});
    return;
  }

  if (request.method !== "GET") {
    sendJson(response, 405, { error: "Méthode non autorisée." });
    return;
  }

  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
  try {
    if (url.pathname === "/health") {
      sendJson(response, 200, { status: "ok" });
      return;
    }

    if (url.pathname === "/api/steam/featured") {
      const data = await getSteamJson(
        "featuredcategories/?cc=fr&l=french",
        3 * 60 * 1000,
      );
      sendJson(response, 200, data);
      return;
    }

    if (url.pathname === "/api/steam/search") {
      const query = url.searchParams.get("q")?.trim() ?? "";
      if (query.length < 2 || query.length > 80) {
        sendJson(response, 400, {
          error: "La recherche doit contenir entre 2 et 80 caractères.",
        });
        return;
      }

      const data = await getSteamJson(
        `storesearch/?${new URLSearchParams({
          term: query,
          cc: "fr",
          l: "french",
        })}`,
        60 * 1000,
      );
      sendJson(response, 200, data);
      return;
    }

    if (url.pathname === "/api/steam/details") {
      const appId = url.searchParams.get("appid") ?? "";
      if (!/^\d{1,12}$/.test(appId)) {
        sendJson(response, 400, { error: "Identifiant Steam invalide." });
        return;
      }

      const data = await getSteamJson(
        `appdetails/?${new URLSearchParams({
          appids: appId,
          cc: "fr",
          l: "french",
        })}`,
        3 * 60 * 1000,
      );
      sendJson(response, 200, data);
      return;
    }

    sendJson(response, 404, { error: "Route API introuvable." });
  } catch (error) {
    const status = error instanceof UpstreamError && error.status === 429 ? 503 : 502;
    const message =
      error instanceof Error
        ? error.message
        : "La boutique Steam est temporairement inaccessible.";
    sendJson(response, status, { error: message });
  }
});

server.on("error", (error) => {
  console.error("Impossible de démarrer le service AG:", error);
  process.exitCode = 1;
});

server.listen(port, "0.0.0.0", () => {
  console.log(`API AG prête sur http://0.0.0.0:${port}`);
});
