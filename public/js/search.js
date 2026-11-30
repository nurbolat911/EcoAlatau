// Client-side search over Eco-Wiki cards. A query "finds" something only if every word matches,
// so "not found" counts in the tracking data are honest.

export function normalize(s) {
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stem(token) {
  return token.length > 3 ? token.replace(/s$/, "") : token;
}

export function searchCards(cards, query) {
  const q = normalize(query);
  if (!q) return [];
  const tokens = q.split(" ").map(stem);
  const results = [];

  for (const card of cards) {
    // Search every language at once, so a Russian or Kazakh query finds the card whatever the UI language.
    const translations = Object.values(card.i18n ?? {});
    // A match in the item's own name outranks the same kind of match in an alias.
    const items = [card.item, ...translations.map((tr) => tr.item)].filter(Boolean).map(normalize);
    const aliases = [...(card.aliases ?? []), ...translations.flatMap((tr) => tr.aliases ?? [])].filter(Boolean).map(normalize);
    const names = [...items, ...aliases];
    let score = 0;
    if (names.includes(q)) score = 100;
    else if (items.some((n) => n.startsWith(q))) score = 85;
    else if (aliases.some((n) => n.startsWith(q))) score = 80;
    else if (items.some((n) => n.includes(q))) score = 65;
    else if (aliases.some((n) => n.includes(q))) score = 60;
    else {
      const hay = normalize([...names, card.bin, card.instruction, ...translations.flatMap((tr) => [tr.bin, tr.instruction])].filter(Boolean).join(" "));
      if (tokens.every((t) => hay.includes(t))) score = 40;
    }
    if (score > 0) results.push({ card, score });
  }

  results.sort((a, b) => b.score - a.score || a.card.item.localeCompare(b.card.item));
  return results.map((r) => r.card);
}
