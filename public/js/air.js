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

// Returns { state: "live" | "stale" | "unavailable", data }.
// On any failure we fall back to the last value this browser saw, clearly marked stale.
export async function loadAqi({ endpoint, fetchFn = globalThis.fetch, storage, timeoutMs = 8000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchFn(endpoint, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await res.json();
    if (!isValidAqi(data)) throw new Error("invalid AQI payload");
    try {
      storage?.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {
      /* storage may be unavailable */
    }
    return { state: data.stale ? "stale" : "live", data };
  } catch {
    const cached = readCache(storage);
    return cached ? { state: "stale", data: cached } : { state: "unavailable", data: null };
  } finally {
    clearTimeout(timer);
  }
}
