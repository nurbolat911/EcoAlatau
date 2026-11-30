import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateChatQuestions } from "../scripts/validate-data.mjs";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const cards = read("../public/data/wiki.json");
const questions = read("../public/data/chat-questions.json");

test("the shipped chat questions are valid and point at real cards", () => {
  assert.deepEqual(validateChatQuestions(questions, cards), []);
  assert.ok(questions.length >= 4);
});

test("broken questions are reported", () => {
  const q = { id: "x", answer: "card:does-not-exist", q: { en: "a", ru: "b", kk: "c" } };
  assert.ok(validateChatQuestions([q], cards).some((e) => e.includes("answer")));
  assert.ok(validateChatQuestions([{ ...q, answer: "air", q: { en: "a" } }], cards).some((e) => e.includes("q.kk")));
  assert.deepEqual(validateChatQuestions([{ ...q, answer: "events" }], cards), []);
});
