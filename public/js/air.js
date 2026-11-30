// Air-quality logic: US EPA AQI categories and "never show a broken widget" loading.
export const AQI_BANDS = [
  { max: 50, id: "good", label: "Good" },
  { max: 100, id: "moderate", label: "Moderate" },
  { max: 150, id: "usg", label: "Unhealthy for sensitive groups" },
  { max: 200, id: "unhealthy", label: "Unhealthy" },
  { max: 300, id: "very_unhealthy", label: "Very unhealthy" },
  { max: Infinity, id: "hazardous", label: "Hazardous" },
];

export function aqiBand(aqi) {
  if (typeof aqi !== "number" || !Number.isFinite(aqi) || aqi < 0) return null;
  return AQI_BANDS.find((b) => aqi <= b.max);
}

const CACHE_KEY = "ea_last_aqi";

export function isValidAqi(data) {
  return (
    data !== null &&
    typeof data === "object" &&
    typeof data.aqi === "number" &&
    Number.isFinite(data.aqi) &&
    typeof data.fetchedAt === "string" &&
    !Number.isNaN(Date.parse(data.fetchedAt))
  );
}

function readCache(storage) {
  try {
    const raw = storage?.getItem(CACHE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    return isValidAqi(data) ? data : null;
  } catch {
    return null;
  }
}

// Open-Meteo air-quality response -> our AQI shape (no key needed; a CAMS model estimate, not a station).
// Shared by the server function (lib/aqi.mjs) and the browser fallback below.
export function parseOpenMeteo(json) {
  const c = json?.current;
  const aqi = typeof c?.us_aqi === "number" && Number.isFinite(c.us_aqi) ? c.us_aqi : null;
  if (aqi === null || typeof c?.time !== "string") throw new Error("Open-Meteo: unexpected response");
  const pm25 = typeof c.pm2_5 === "number" && Number.isFinite(c.pm2_5) ? Math.round(c.pm2_5 * 10) / 10 : null;
  return {
    aqi,
    ...(pm25 !== null ? { pm25 } : {}),
    station: "Almaty (model estimate)",
    source: "Open-Meteo (CAMS model)",
    sourceUrl: "https://open-meteo.com/",
    fetchedAt: new Date(`${c.time}Z`).toISOString(), // requested with timezone=GMT
  };
}

// Browser fallback for static hosting without our /api/aqi function (e.g. GitHub Pages).
export const OPEN_METEO_FALLBACK = {
  url: "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=43.2389&longitude=76.8897&current=us_aqi,pm2_5&timezone=GMT",
  parse: parseOpenMeteo,
};

// Returns { state: "live" | "stale" | "unavailable", data }.
// Tries our endpoint, then the optional fallback; if both fail we show the last value this browser saw, marked stale.
export async function loadAqi({ endpoint, fallback, fetchFn = globalThis.fetch, storage, timeoutMs = 8000 } = {}) {
  const sources = [{ url: endpoint, parse: (j) => j }, ...(fallback ? [fallback] : [])];
  for (const src of sources) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetchFn(src.url, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const data = src.parse(await res.json());
      if (!isValidAqi(data)) throw new Error("invalid AQI payload");
      try {
        storage?.setItem(CACHE_KEY, JSON.stringify(data));
      } catch {
        /* storage may be unavailable */
      }
      return { state: data.stale ? "stale" : "live", data };
    } catch {
      /* try the next source */
    } finally {
      clearTimeout(timer);
    }
  }
  const cached = readCache(storage);
  return cached ? { state: "stale", data: cached } : { state: "unavailable", data: null };
}
