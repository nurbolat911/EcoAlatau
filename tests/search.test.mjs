import test from "node:test";
import assert from "node:assert/strict";
import { normalize, searchCards } from "../public/js/search.js";

// Test-only fixtures: these are NOT real sorting rules and never ship in public/data.
const cards = [
  { id: "t-cup", item: "Paper cup", aliases: ["coffee cup", "takeaway cup"], bin: "bin-a", instruction: "fixture text one" },
  { id: "t-bottle", item: "Plastic bottle", aliases: ["pet bottle"], bin: "bin-b", instruction: "fixture text two" },
  { id: "t-battery", item: "Batteries", aliases: ["battery"], bin: "special", instruction: "fixture text three" },
];

test("normalize lowercases, strips punctuation and diacritics", () => {
  assert.equal(normalize("  Café-Cup!! "), "cafe cup");
});

test("exact alias ranks first", () => {
  assert.equal(searchCards(cards, "coffee cup")[0].id, "t-cup");
});

test("plural queries still match", () => {
  assert.equal(searchCards(cards, "bottles")[0].id, "t-bottle");
});

test("prefix matches", () => {
  assert.deepEqual(searchCards(cards, "batt").map((c) => c.id), ["t-battery"]);
});

test("a query with an unmatched word returns nothing (honest not-found)", () => {
  assert.deepEqual(searchCards(cards, "bottle spaceship"), []);
});

test("Russian and Kazakh queries find cards through translations", () => {
  const withTr = [
    { ...cards[0], i18n: { ru: { item: "Бумажный стаканчик", aliases: ["стакан от кофе"] }, kk: { item: "Қағаз стақан" } } },
    cards[1],
  ];
  assert.equal(searchCards(withTr, "стаканчик")[0].id, "t-cup");
  assert.equal(searchCards(withTr, "Стакан от кофе")[0].id, "t-cup");
  assert.equal(searchCards(withTr, "қағаз")[0].id, "t-cup");
});

test("a match in the item name outranks the same match in an alias", () => {
  const list = [
    { id: "a-alias", item: "Broken glass", aliases: ["broken bottle"], bin: "x", instruction: "x" },
    { id: "b-item", item: "Plastic bottle", aliases: [], bin: "x", instruction: "x" },
  ];
  assert.equal(searchCards(list, "bottle")[0].id, "b-item");
});

test("empty query returns nothing", () => {
  assert.deepEqual(searchCards(cards, "   "), []);
});
