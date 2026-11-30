import test from "node:test";
import assert from "node:assert/strict";
import { buildRecord, createTracker, getSessionId, sanitize } from "../public/js/tracker.js";

const memStorage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
};

test("session id is created once and reused", () => {
  const s = memStorage();
  assert.equal(getSessionId(s), getSessionId(s));
});

test("session id still works when storage throws", () => {
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.ok(getSessionId(broken).length > 5);
});

test("sanitize truncates long strings and drops empty values", () => {
  const out = sanitize({ q: "x".repeat(500), a: null, b: undefined, n: 3 });
  assert.equal(out.q.length, 200);
  assert.deepEqual(Object.keys(out).sort(), ["n", "q"]);
});

test("params cannot overwrite core fields", () => {
  const rec = buildRecord("wiki", "search", { part: "hacked", event: "hacked", sid: "x", ts: "x" }, new Date("2026-12-01T00:00:00Z"), "sid-1");
  assert.equal(rec.part, "wiki");
  assert.equal(rec.event, "search");
  assert.equal(rec.sid, "sid-1");
  assert.equal(rec.ts, "2026-12-01T00:00:00.000Z");
  assert.equal(JSON.parse(rec.data).part, "hacked");
});

test("context fields (like the UI language) are added to every record", () => {
  const track = createTracker({ config: {}, send: () => {}, context: () => ({ lang: "kk" }) });
  assert.equal(JSON.parse(track("wiki", "search", { query: "x" }).data).lang, "kk");
  const broken = createTracker({ config: {}, send: () => {}, context: () => { throw new Error("x"); } });
  assert.doesNotThrow(() => broken("site", "visit"));
});

test("tracker hands each record to send and never throws", () => {
  const sent = [];
  const track = createTracker({ config: {}, send: (r) => sent.push(r) });
  const rec = track("events", "click_organizer", { event_id: "e1" });
  assert.equal(sent.length, 1);
  assert.equal(rec.part, "events");

  const bad = createTracker({ config: {}, send: () => { throw new Error("boom"); } });
  assert.doesNotThrow(() => bad("site", "visit"));
});
