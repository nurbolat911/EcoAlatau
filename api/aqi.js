// GET /api/aqi — current Almaty AQI for the air-quality widget (Vercel serverless function).
// Keys come from environment variables only (IQAIR_API_KEY, WAQI_TOKEN); without them it uses Open-Meteo.
import { createAqiService } from "../lib/aqi.mjs";

let service; // module scope: the cache survives between invocations of a warm function

export default async function handler(req, res, { getAqi } = {}) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.statusCode = 405;
    res.setHeader("Allow", "GET, HEAD");
    return res.end(JSON.stringify({ error: "method not allowed" }));
  }
  const get = getAqi ?? (service ??= createAqiService({ env: process.env }));
  try {
    const data = await get();
    // Let the CDN share fresh readings for 10 minutes so the provider is called rarely.
    res.setHeader("Cache-Control", data.stale ? "no-store" : "public, s-maxage=600, stale-while-revalidate=1800");
    res.statusCode = 200;
    res.end(req.method === "HEAD" ? undefined : JSON.stringify(data));
  } catch (err) {
    console.error(err.message);
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 503;
    res.end(JSON.stringify({ error: "air-quality data unavailable" }));
  }
}
