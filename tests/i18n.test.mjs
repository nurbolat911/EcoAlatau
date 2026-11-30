import test from "node:test";
import assert from "node:assert/strict";
import { LANGS, STRINGS, formatDate, pick, resolveLang, t } from "../public/js/i18n.js";

test("Kazakh dates use Kazakh month names in Almaty time, not the browser's fallback", () => {
  const d = new Date("2026-11-30T15:00:00Z");
  assert.equal(formatDate(d, "kk"), "30 қараша 2026 ж., 20:00");
  assert.equal(formatDate(d, "kk", { withTime: false }), "30 қараша 2026 ж.");
  assert.equal(formatDate(new Date("2026-01-04T19:30:00Z"), "kk"), "5 қаңтар 2026 ж., 00:30");
  assert.match(formatDate(d, "ru"), /2026/);
});

test("every language has exactly the English keys, all non-empty", () => {
  const keys = Object.keys(STRINGS.en).sort();
  for (const lang of LANGS) {
    assert.deepEqual(Object.keys(STRINGS[lang]).sort(), keys, `${lang} keys differ from en`);
    for (const k of keys) assert.ok(STRINGS[lang][k].trim(), `${lang}.${k} is empty`);
  }
});

test("placeholders match across languages", () => {
  const vars = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const k of Object.keys(STRINGS.en)) {
    for (const lang of LANGS) assert.equal(vars(STRINGS[lang][k]), vars(STRINGS.en[k]), `${lang}.${k}`);
  }
});

test("t interpolates and falls back to English, then to the key", () => {
  assert.equal(t("ru", "wiki_results", { n: 3 }), "Найдено: 3.");
  assert.equal(t("xx", "yes"), "Yes");
  assert.equal(t("en", "missing_key"), "missing_key");
});

test("pick uses the translation and falls back to English", () => {
  const card = { item: "Battery", aliases: ["cell"], i18n: { ru: { item: "Батарейка", aliases: [] }, kk: { item: "  " } } };
  assert.equal(pick(card, "item", "ru"), "Батарейка");
  assert.equal(pick(card, "item", "kk"), "Battery");
  assert.equal(pick(card, "item", "en"), "Battery");
  assert.deepEqual(pick(card, "aliases", "ru"), ["cell"]);
});

test("resolveLang prefers the URL, then the saved choice, then English", () => {
  assert.equal(resolveLang({ urlParam: "ru", saved: "kk" }), "ru");
  assert.equal(resolveLang({ urlParam: "KZ" }), "kk");
  assert.equal(resolveLang({ urlParam: "de", saved: "kk" }), "kk");
  assert.equal(resolveLang({}), "en");
});
