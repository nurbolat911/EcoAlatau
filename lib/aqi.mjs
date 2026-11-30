// Server-side AQI for Almaty: tries providers in order, caches the last good reading, and serves it
// as stale when every provider fails. Output shape (consumed by public/js/air.js):
// { aqi, pm25?, station, source, sourceUrl, fetchedAt, stale }
export const ALMATY = { lat: 43.2389, lon: 76.8897 };
const MAX_AGE_MS = 3 * 60 * 60 * 1000; // a reading older than 3 h is shown as stale
const TIMEOUT_MS = 6000;

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

async function getJson(fetchFn, url) {
  const res = await fetchFn(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// IQAir AirVisual (station data, needs IQAIR_API_KEY). Free tier gives US AQI, not PM2.5 µg/m³.
export function parseIqair(json) {
  const p = json?.data?.current?.pollution;
  const aqi = num(p?.aqius);
  if (json?.status !== "success" || aqi === null || !p?.ts) throw new Error("IQAir: unexpected response");
  return { aqi, station: json.data.city ?? "Almaty", source: "IQAir", sourceUrl: "https://www.iqair.com/kazakhstan/almaty", fetchedAt: new Date(p.ts).toISOString() };
}

// World Air Quality Index project (station data, needs WAQI_TOKEN). iaqi.pm25 is an index, not µg/m³, so it is not used.
export function parseWaqi(json) {
  const aqi = num(json?.data?.aqi);
  if (json?.status !== "ok" || aqi === null || !json?.data?.time?.iso) throw new Error("WAQI: unexpected response");
  return { aqi, station: json.data.city?.name ?? "Almaty", source: "WAQI (aqicn.org)", sourceUrl: json.data.city?.url ?? "https://aqicn.org/city/almaty/", fetchedAt: new Date(json.data.time.iso).toISOString() };
}

// Open-Meteo air-quality API (no key; CAMS model estimate, not a station measurement).
export function parseOpenMeteo(json) {
  const c = json?.current;
  const aqi = num(c?.us_aqi);
  if (aqi === null || typeof c?.time !== "string") throw new Error("Open-Meteo: unexpected response");
  const pm25 = num(c.pm2_5);
  return {
    aqi,
    ...(pm25 !== null ? { pm25: Math.round(pm25 * 10) / 10 } : {}),
    station: "Almaty (model estimate)",
    source: "Open-Meteo (CAMS model)",
    sourceUrl: "https://open-meteo.com/",
    fetchedAt: new Date(`${c.time}Z`).toISOString(), // requested with timezone=GMT
  };
}

export function providers(env = {}) {
  const { lat, lon } = ALMATY;
  const list = [];
  if (env.IQAIR_API_KEY) {
    list.push({ name: "iqair", url: `https://api.airvisual.com/v2/nearest_city?lat=${lat}&lon=${lon}&key=${encodeURIComponent(env.IQAIR_API_KEY)}`, parse: parseIqair });
  }
  if (env.WAQI_TOKEN) {
    list.push({ name: "waqi", url: `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${encodeURIComponent(env.WAQI_TOKEN)}`, parse: parseWaqi });
  }
  list.push({ name: "open-meteo", url: `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5&timezone=GMT`, parse: parseOpenMeteo });
  return list;
}

export function createAqiService({ fetchFn = globalThis.fetch, env = {}, now = () => Date.now() } = {}) {
  const ttlMs = (Number(env.AQI_CACHE_TTL_SECONDS) > 0 ? Number(env.AQI_CACHE_TTL_SECONDS) : 900) * 1000;
  let cache = null; // { data, at }

  const withAge = (data) => ({ ...data, stale: now() - Date.parse(data.fetchedAt) > MAX_AGE_MS });

  return async function getAqi() {
    if (cache && now() - cache.at < ttlMs) return withAge(cache.data);
    const errors = [];
    for (const p of providers(env)) {
      try {
        const data = p.parse(await getJson(fetchFn, p.url));
        if (data.aqi < 0 || Number.isNaN(Date.parse(data.fetchedAt))) throw new Error(`${p.name}: invalid values`);
        cache = { data, at: now() };
        return withAge(data);
      } catch (err) {
        errors.push(`${p.name}: ${err.message}`);
      }
    }
    if (cache) return { ...cache.data, stale: true };
    throw new Error(`all AQI providers failed (${errors.join("; ")})`);
  };
}
