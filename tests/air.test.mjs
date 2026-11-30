import test from "node:test";
import assert from "node:assert/strict";
import { aqiBand, isValidAqi, loadAqi, parseOpenMeteo } from "../public/js/air.js";

const memStorage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
};
const reading = (aqi, extra = {}) => ({ aqi, fetchedAt: "2026-12-01T05:00:00Z", ...extra });
const okFetch = (body) => async () => ({ ok: true, json: async () => body });
const failFetch = async () => { throw new Error("network down"); };

test("AQI band boundaries follow US EPA categories", () => {
  const id = (n) => aqiBand(n).id;
  assert.equal(id(0), "good");
  assert.equal(id(50), "good");
  assert.equal(id(51), "moderate");
  assert.equal(id(100), "moderate");
  assert.equal(id(101), "usg");
  assert.equal(id(150), "usg");
  assert.equal(id(151), "unhealthy");
  assert.equal(id(200), "unhealthy");
  assert.equal(id(201), "very_unhealthy");
  assert.equal(id(300), "very_unhealthy");
  assert.equal(id(301), "hazardous");
});

test("invalid AQI values have no band", () => {
  assert.equal(aqiBand(-1), null);
  assert.equal(aqiBand(NaN), null);
  assert.equal(aqiBand("80"), null);
});

test("payload validation", () => {
  assert.equal(isValidAqi(reading(80)), true);
  assert.equal(isValidAqi({ aqi: 80 }), false);
  assert.equal(isValidAqi(null), false);
});

test("live data is returned and cached", async () => {
  const storage = memStorage();
  const r = await loadAqi({ endpoint: "/x", fetchFn: okFetch(reading(120)), storage });
  assert.equal(r.state, "live");
  assert.equal(r.data.aqi, 120);
  assert.ok(storage.getItem("ea_last_aqi"));
});

test("on failure the last cached reading is shown as stale", async () => {
  const storage = memStorage();
  await loadAqi({ endpoint: "/x", fetchFn: okFetch(reading(120)), storage });
  const r = await loadAqi({ endpoint: "/x", fetchFn: failFetch, storage });
  assert.equal(r.state, "stale");
  assert.equal(r.data.aqi, 120);
});

test("with no cache and no network the state is unavailable, not a fake number", async () => {
  const r = await loadAqi({ endpoint: "/x", fetchFn: failFetch, storage: memStorage() });
  assert.deepEqual(r, { state: "unavailable", data: null });
});

test("server-flagged stale data stays stale", async () => {
  const r = await loadAqi({ endpoint: "/x", fetchFn: okFetch(reading(90, { stale: true })), storage: memStorage() });
  assert.equal(r.state, "stale");
});

test("when our endpoint is missing, the Open-Meteo fallback is used (static hosting)", async () => {
  const om = { current: { time: "2026-12-01T10:00", us_aqi: 95, pm2_5: 31.26 } };
  const fetchFn = async (url) => (url.startsWith("api/") ? { ok: false, status: 404 } : { ok: true, json: async () => om });
  const r = await loadAqi({ endpoint: "api/aqi", fallback: { url: "https://x/open-meteo", parse: parseOpenMeteo }, fetchFn, storage: memStorage() });
  assert.equal(r.state, "live");
  assert.equal(r.data.aqi, 95);
  assert.equal(r.data.pm25, 31.3);
  assert.equal(r.data.source, "Open-Meteo (CAMS model)");
});

test("both sources failing still falls back to the cached reading", async () => {
  const storage = memStorage();
  await loadAqi({ endpoint: "/x", fetchFn: okFetch(reading(70)), storage });
  const r = await loadAqi({ endpoint: "/x", fallback: { url: "/y", parse: parseOpenMeteo }, fetchFn: failFetch, storage });
  assert.equal(r.state, "stale");
  assert.equal(r.data.aqi, 70);
});

test("garbage responses are rejected", async () => {
  const r = await loadAqi({ endpoint: "/x", fetchFn: okFetch({ hello: "world" }), storage: memStorage() });
  assert.equal(r.state, "unavailable");
});

test("HTTP errors fall back too", async () => {
  const r = await loadAqi({ endpoint: "/x", fetchFn: async () => ({ ok: false, status: 500 }), storage: memStorage() });
  assert.equal(r.state, "unavailable");
});
