import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { answer, contentWords, similar } from "../public/js/chat.js";

const cards = JSON.parse(readFileSync(new URL("../public/data/wiki.json", import.meta.url), "utf8"));
const { questions } = JSON.parse(readFileSync(new URL("../docs/chat-test-questions.json", import.meta.url), "utf8"));

const outcome = (res) => (res.kind === "found" ? `card:${res.cards[0].id}` : res.kind);

test("word forms match across languages", () => {
  assert.ok(similar("батарейкаларды", "батарейка"));
  assert.ok(similar("стақанды", "стақан"));
  assert.ok(similar("bottles", "bottle"));
  assert.ok(!similar("phone", "photo"));
  assert.ok(!similar("plate", "plastic"));
});

test("filler words are dropped, but 'can' survives as the item", () => {
  assert.deepEqual(contentWords("Where can I recycle batteries?"), ["batteries"]);
  assert.deepEqual(contentWords("where do I put a soda can"), ["soda", "can"]);
});

test("unknown items are not guessed", () => {
  assert.equal(answer(cards, "pizza box").kind, "not_found");
  assert.equal(answer([], "coffee cup").kind, "not_found");
});

test("scored question set: at least 16 of 20 correct, and every suggestion chip works", () => {
  const scored = questions.slice(0, 20);
  const chips = questions.slice(20);
  const misses = scored.filter(({ q, expect }) => outcome(answer(cards, q)) !== expect);
  console.log(`chat accuracy: ${scored.length - misses.length}/${scored.length}`);
  for (const m of misses) console.log(`  miss: "${m.q}" -> ${outcome(answer(cards, m.q))} (expected ${m.expect})`);
  assert.ok(scored.length - misses.length >= 16, `only ${scored.length - misses.length}/20 correct`);
  for (const { q, expect } of chips) assert.equal(outcome(answer(cards, q)), expect, `chip "${q}"`);
});
