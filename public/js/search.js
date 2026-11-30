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
    const names = [card.item, ...(card.aliases ?? []), ...translations.flatMap((tr) => [tr.item, ...(tr.aliases ?? [])])]
      .filter(Boolean)
      .map(normalize);
    let score = 0;
    if (names.includes(q)) score = 100;
    else if (names.some((n) => n.startsWith(q))) score = 80;
    else if (names.some((n) => n.includes(q))) score = 60;
    else {
      const hay = normalize([...names, card.bin, card.instruction, ...translations.flatMap((tr) => [tr.bin, tr.instruction])].filter(Boolean).join(" "));
      if (tokens.every((t) => hay.includes(t))) score = 40;
    }
    if (score > 0) results.push({ card, score });
  }

  results.sort((a, b) => b.score - a.score || a.card.item.localeCompare(b.card.item));
  return results.map((r) => r.card);
}
