import test from "node:test";
import assert from "node:assert/strict";
import { createAqiService, parseIqair, parseOpenMeteo, parseWaqi, providers } from "../lib/aqi.mjs";
import handler from "../api/aqi.js";

// Fixture payloads shaped like each provider's documented response (values are made up).
const OPEN_METEO = { current: { time: "2026-11-30T17:00", interval: 3600, us_aqi: 110, pm2_5: 42.14 } };
const IQAIR = { status: "success", data: { city: "Almaty", current: { pollution: { ts: "2026-11-30T16:00:00.000Z", aqius: 152, mainus: "p2" } } } };
const WAQI = { status: "ok", data: { aqi: 140, city: { name: "Almaty, Kazakhstan", url: "https://aqicn.org/city/almaty/" }, time: { iso: "2026-11-30T21:00:00+05:00" }, iaqi: { pm25: { v: 140 } } } };

const NOW = Date.parse("2026-11-30T17:30:00Z");
const reply = (body, ok = true) => async () => ({ ok, status: ok ? 200 : 500, json: async () => body });
const byHost = (map) => async (url) => {
  const host = new URL(url).host;
  if (!(host in map)) throw new Error(`unexpected host ${host}`);
  const v = map[host];
  if (v instanceof Error) throw v;
  return { ok: true, status: 200, json: async () => v };
};

test("each provider response is normalised", () => {
  assert.deepEqual(parseOpenMeteo(OPEN_METEO), {
    aqi: 110, pm25: 42.1, station: "Almaty (model estimate)", source: "Open-Meteo (CAMS model)",
    sourceUrl: "https://open-meteo.com/", fetchedAt: "2026-11-30T17:00:00.000Z",
  });
  assert.equal(parseIqair(IQAIR).aqi, 152);
  assert.equal(parseIqair(IQAIR).pm25, undefined);
  const w = parseWaqi(WAQI);
  assert.equal(w.aqi, 140);
  assert.equal(w.fetchedAt, "2026-11-30T16:00:00.000Z");
  assert.equal(w.pm25, undefined); // iaqi.pm25 is an index, never shown as µg/m³
});

test("malformed responses are rejected", () => {
  assert.throws(() => parseOpenMeteo({ current: { time: "x" } }));
  assert.throws(() => parseIqair({ status: "fail", data: "call_limit_reached" }));
  assert.throws(() => parseWaqi({ status: "ok", data: { aqi: "-", time: { iso: "2026-11-30T21:00:00+05:00" } } }));
});

test("keys decide the provider order; Open-Meteo is always the last resort", () => {
  assert.deepEqual(providers({}).map((p) => p.name), ["open-meteo"]);
  assert.deepEqual(providers({ IQAIR_API_KEY: "k", WAQI_TOKEN: "t" }).map((p) => p.name), ["iqair", "waqi", "open-meteo"]);
});

test("a failing provider falls through to the next one", async () => {
  const fetchFn = byHost({ "api.airvisual.com": new Error("down"), "api.waqi.info": WAQI, "air-quality-api.open-meteo.com": OPEN_METEO });
  const get = createAqiService({ fetchFn, env: { IQAIR_API_KEY: "k", WAQI_TOKEN: "t" }, now: () => NOW });
  const r = await get();
  assert.equal(r.source, "WAQI (aqicn.org)");
  assert.equal(r.stale, false);
});

test("fresh readings are cached for the TTL", async () => {
  let calls = 0;
  let t = NOW;
  const get = createAqiService({ fetchFn: async () => (calls++, { ok: true, json: async () => OPEN_METEO }), now: () => t });
  await get();
  t += 5 * 60 * 1000;
  await get();
  assert.equal(calls, 1);
  t += 11 * 60 * 1000;
  await get();
  assert.equal(calls, 2);
});

test("when every provider fails, the last good reading is served as stale", async () => {
  let t = NOW;
  let fail = false;
  const get = createAqiService({ fetchFn: async () => { if (fail) throw new Error("down"); return { ok: true, json: async () => OPEN_METEO }; }, now: () => t });
  await get();
  fail = true;
  t += 20 * 60 * 1000;
  const r = await get();
  assert.equal(r.aqi, 110);
  assert.equal(r.stale, true);
});

test("with no cache and no provider, the service throws (no fake numbers)", async () => {
  const get = createAqiService({ fetchFn: reply({}, false), now: () => NOW });
  await assert.rejects(get());
});

test("a reading older than 3 hours is marked stale", async () => {
  const old = { current: { ...OPEN_METEO.current, time: "2026-11-30T10:00" } };
  const get = createAqiService({ fetchFn: reply(old), now: () => NOW });
  assert.equal((await get()).stale, true);
});

const fakeRes = () => {
  const headers = {};
  return {
    headers,
    statusCode: 0,
    body: undefined,
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    end(b) { this.body = b; },
  };
};

test("handler returns JSON with CDN caching for fresh data", async () => {
  const res = fakeRes();
  await handler({ method: "GET" }, res, { getAqi: async () => ({ aqi: 90, fetchedAt: "2026-11-30T17:00:00.000Z", stale: false }) });
  assert.equal(res.statusCode, 200);
  assert.match(res.headers["cache-control"], /s-maxage=600/);
  assert.equal(JSON.parse(res.body).aqi, 90);
});

test("handler returns 503 JSON when no data, and 405 for other methods", async () => {
  const res = fakeRes();
  await handler({ method: "GET" }, res, { getAqi: async () => { throw new Error("x"); } });
  assert.equal(res.statusCode, 503);
  assert.equal(res.headers["cache-control"], "no-store");
  const res2 = fakeRes();
  await handler({ method: "POST" }, res2);
  assert.equal(res2.statusCode, 405);
});
