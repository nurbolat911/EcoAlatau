import test from "node:test";
import assert from "node:assert/strict";
import { validateAdvice, validateConfig, validateEvents, validateWiki } from "../scripts/validate-data.mjs";

const tr = { item: "fixture", bin: "fixture", instruction: "fixture" };
const card = (n) => ({
  id: `card-${n}`, item: `Item ${n}`, bin: "bin", instruction: "fixture instruction",
  source: { title: "Fixture source", url: "https://example.com/a" }, last_checked: "2026-11-30",
  i18n: { ru: tr, kk: tr },
});
const event = (n, start = "2026-12-20") => ({
  id: `event-${n}`, title: `Event ${n}`, date_start: start, location: "Fixture place", organizer: "Fixture org",
  platform: "telegram", source_url: "https://t.me/example/1", verified_on: "2026-11-30",
});
const now = new Date("2026-12-01T00:00:00Z");

test("empty data passes the structure check but fails the release check", () => {
  assert.deepEqual(validateWiki([]), []);
  assert.ok(validateWiki([], { release: true }).length > 0);
  assert.deepEqual(validateEvents([], { now }), []);
  assert.ok(validateEvents([], { release: true, now }).length > 0);
});

test("wiki release needs 15-25 cards", () => {
  const cards = (n) => Array.from({ length: n }, (_, i) => card(i));
  assert.ok(validateWiki(cards(14), { release: true }).length > 0);
  assert.deepEqual(validateWiki(cards(15), { release: true }), []);
  assert.deepEqual(validateWiki(cards(25), { release: true }), []);
  assert.ok(validateWiki(cards(26), { release: true }).length > 0);
});

test("wiki cards must cite an http(s) source and have unique ids", () => {
  const bad = { ...card(1), source: { title: "x", url: "javascript:alert(1)" } };
  assert.ok(validateWiki([bad]).some((e) => e.includes("source")));
  assert.ok(validateWiki([card(1), card(1)]).some((e) => e.includes("duplicate")));
});

test("events release needs 6-10 upcoming events and no past ones", () => {
  const events = (n) => Array.from({ length: n }, (_, i) => event(i));
  assert.ok(validateEvents(events(5), { release: true, now }).length > 0);
  assert.deepEqual(validateEvents(events(6), { release: true, now }), []);
  assert.ok(validateEvents([...events(6), event(99, "2026-11-01")], { release: true, now }).some((e) => e.includes("past")));
});

test("events need a source link and a verification date", () => {
  const e = { ...event(1), source_url: "", verified_on: "" };
  const errs = validateEvents([e], { now });
  assert.ok(errs.some((x) => x.includes("source_url")));
  assert.ok(errs.some((x) => x.includes("verified_on")));
});

test("wiki release needs RU and KZ translations of item, bin and instruction", () => {
  const cards = Array.from({ length: 15 }, (_, i) => card(i));
  cards[0] = { ...cards[0], i18n: { ru: tr } };
  const errs = validateWiki(cards, { release: true });
  assert.ok(errs.some((e) => e.includes("i18n.kk.item")));
  assert.deepEqual(validateWiki([cards[0]]), []); // fine outside release
});

test("translations must use ru/kk and known fields", () => {
  assert.ok(validateWiki([{ ...card(1), i18n: { de: tr } }]).some((e) => e.includes('"de"')));
  assert.ok(validateWiki([{ ...card(1), i18n: { ru: { colour: "x" } } }]).some((e) => e.includes("not a translatable")));
  assert.ok(validateWiki([{ ...card(1), i18n: { ru: { aliases: "x" } } }]).some((e) => e.includes("aliases")));
  assert.ok(validateEvents([{ ...event(1), i18n: { kk: { title: "" } } }], { now }).some((e) => e.includes("i18n.kk.title")));
});

test("advice release needs a source and tips for every band", () => {
  const tips = { good: ["a"], moderate: ["a"], usg: ["a"], unhealthy: ["a"], very_unhealthy: ["a"], hazardous: ["a"] };
  const advice = { source: { title: "Fixture", url: "https://example.com" }, tips, i18n: { ru: { tips }, kk: { tips } } };
  assert.ok(validateAdvice({ ...advice, i18n: { ru: { tips } } }, { release: true }).some((e) => e.includes("i18n.kk")));
  assert.deepEqual(validateAdvice(advice, { release: true }), []);
  assert.ok(validateAdvice(null, { release: true }).length > 0);
  assert.deepEqual(validateAdvice(null), []);
  assert.ok(validateAdvice({ ...advice, tips: { good: ["a"] } }, { release: true }).length > 0);
});

test("release config must be filled in", () => {
  assert.ok(validateConfig({ GA_MEASUREMENT_ID: "", SHEET_ENDPOINT: "", SURVEY_URL: "" }, { release: true }).length === 3);
  assert.deepEqual(
    validateConfig({ GA_MEASUREMENT_ID: "G-ABC123", SHEET_ENDPOINT: "https://script.google.com/x", SURVEY_URL: "https://forms.gle/x" }, { release: true }),
    [],
  );
  assert.deepEqual(validateConfig({}), []);
});
