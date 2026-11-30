// Rule-based chat assistant. No AI model: it answers only from the Eco-Wiki cards, routes air and
// event questions to those sections, and says "not in the guide" instead of guessing.
import { normalize, searchCards } from "./search.js";

const words = (list) => new Set(list.flatMap((w) => normalize(w).split(" ")).filter(Boolean));

// Filler words in questions ("where do I throw...", "куда выбросить...", "қайда тастаймын...").
const STOP = words([
  // en
  "where", "do", "does", "i", "we", "you", "me", "my", "should", "could", "would", "put", "throw", "away", "out", "the", "a", "an",
  "to", "of", "with", "how", "what", "about", "dispose", "recycle", "recycling", "is", "are", "it", "this", "these", "in", "into",
  "which", "bin", "please", "almaty", "old", "used", "empty", "give", "take", "need", "want", "for", "and", "or", "there", "go", "goes",
  "ok", "okay", "today", "now", "any", "some", "soon", "on", "at", "near",
  // ru
  "куда", "где", "как", "что", "мне", "можно", "нужно", "надо", "выбросить", "выбрасывать", "выкинуть", "сдать", "сдавать", "деть",
  "девать", "утилизировать", "это", "эти", "в", "на", "с", "и", "или", "а", "по", "из", "под", "от", "для", "мой", "моя", "мои",
  "старый", "старые", "старую", "пожалуйста", "алматы", "ли", "бы", "я", "есть", "сегодня", "сейчас", "скоро", "какой", "какая",
  "какие", "будут", "делать",
  // kk
  "қайда", "қалай", "не", "мен", "маған", "керек", "болады", "тастау", "тастаймын", "тастасам", "тастауға", "өткізу", "өткіземін",
  "өткізуге", "бұл", "мына", "және", "немесе", "ескі", "алматы", "ба", "бе", "па", "пе", "ма", "ме", "қай", "жерге", "бар", "бүгін",
  "қазір", "жақында", "қандай", "істеу",
]);

const GREETINGS = words(["hi", "hello", "hey", "привет", "здравствуйте", "добрый", "день", "сәлем", "салем", "сәлеметсіз", "бе"]);
const AIR = words(["air", "aqi", "smog", "pollution", "воздух", "смог", "загрязнение", "ауа", "түтін"]);
const EVENTS = words(["event", "events", "cleanup", "subbotnik", "volunteer", "событие", "события", "субботник", "волонтер", "шара"]);

const stem = (w) => (w.length > 3 ? w.replace(/s$/, "") : w);

// Same word in another form ("батарейки"/"батарейкаларды", "стақан"/"стақанды", "bottles"/"bottle").
export function similar(a, b) {
  const x = stem(a);
  const y = stem(b);
  if (x === y) return true;
  let i = 0;
  while (i < x.length && i < y.length && x[i] === y[i]) i++;
  return i >= Math.max(4, Math.min(x.length, y.length) - 2);
}

export function contentWords(question) {
  const all = normalize(question).split(" ").filter(Boolean);
  // "can" is filler in "where can I…" but an item in "…a soda can": keep it only as the last word.
  return all.filter((w, i) => !STOP.has(w) && !(w === "can" && i < all.length - 1));
}

function nameWords(card) {
  const tr = Object.values(card.i18n ?? {});
  return [card.item, ...(card.aliases ?? []), ...tr.flatMap((t) => [t.item, ...(t.aliases ?? [])])]
    .filter(Boolean)
    .flatMap((s) => normalize(s).split(" "));
}

const hasAny = (list, set) => list.some((w) => [...set].some((s) => similar(w, s)));

// Returns { kind: "help" | "air" | "events" | "found" | "multiple" | "not_found", cards: [...] }.
export function answer(cards, question) {
  const all = normalize(question).split(" ").filter(Boolean);
  const content = contentWords(question);

  if (!all.length || all.every((w) => GREETINGS.has(w) || STOP.has(w))) return { kind: "help", cards: [] };
  if (hasAny(content, AIR)) return { kind: "air", cards: [] };
  if (hasAny(content, EVENTS)) return { kind: "events", cards: [] };
  if (!content.length) return { kind: "not_found", cards: [] };

  const direct = searchCards(cards, content.join(" "));
  if (direct.length) return { kind: "found", cards: direct.slice(0, 3) };

  // Fuzzy fallback for word forms. Every content word must match (one miss allowed for 3+ words),
  // so an unknown item like "pizza box" is reported as not found instead of a loose guess.
  const needed = content.length >= 3 ? content.length - 1 : content.length;
  const scored = cards
    .map((card) => {
      const names = nameWords(card);
      return { card, hits: content.filter((w) => names.some((n) => similar(w, n))).length };
    })
    .filter((s) => s.hits >= needed)
    .sort((a, b) => b.hits - a.hits || a.card.item.localeCompare(b.card.item));

  if (!scored.length) return { kind: "not_found", cards: [] };
  const best = scored.filter((s) => s.hits === scored[0].hits).map((s) => s.card);
  return best.length === 1
    ? { kind: "found", cards: scored.slice(0, 3).map((s) => s.card) }
    : { kind: "multiple", cards: best.slice(0, 3) };
}
