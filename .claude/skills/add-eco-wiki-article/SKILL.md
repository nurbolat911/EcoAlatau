---
name: add-eco-wiki-article
description: Add or update an Eco-Wiki article for EcoAlatau (waste sorting guides, local regulations, Almaty ecology facts). Use when asked to write, edit, translate or review wiki content, or to add a new sorting/recycling topic.
---

# Add or update an Eco-Wiki article

The Eco-Wiki is the project's authoritative "Wikipedia for Almaty sustainability". Accuracy and local relevance matter more than volume.

## Steps

1. **Check for an existing article.** Search the content directory for the topic first; update instead of duplicating.
2. **Gather sources.** Use official or credible sources (city/government pages, Kazhydromet, recycling operators, academic or NGO reports, reliable news). Record each source's title, publisher, URL and access date.
3. **Write the article** in plain, short language aimed at a student reader:
   - Title and a one-sentence summary ("what to do").
   - Steps or a do/don't list first; background after.
   - Almaty-specific details (where to take items, which containers, relevant local rules) — mark anything uncertain.
   - Related articles and, if relevant, a link to current events or the AQI widget.
4. **Add the card** to `public/data/wiki.json` (MVP: English only, 15-25 cards):
   ```json
   {
     "id": "coffee-cup",
     "item": "Coffee cup",
     "aliases": ["paper cup", "takeaway cup"],
     "bin": "short destination label shown as a tag",
     "instruction": "One or two plain sentences: what to do with it in Almaty.",
     "notes": "optional extra detail",
     "source": { "title": "Publisher: page title", "url": "https://..." },
     "last_checked": "YYYY-MM-DD"
   }
   ```
   Add aliases for the words students actually type; check `search_no_results` queries in the tracking Sheet for ideas.

   Add Russian and Kazakh translations (required for release):
   ```json
   "i18n": {
     "ru": { "item": "...", "aliases": ["..."], "bin": "...", "instruction": "...", "notes": "..." },
     "kk": { "item": "...", "aliases": ["..."], "bin": "...", "instruction": "...", "notes": "..." }
   }
   ```
   Translated aliases matter: search looks through every language at once. Keep the meaning identical to the English text; ask a native speaker to proofread. Run `npm run validate`.
5. **Verify.** Every factual or regulatory claim must trace to a listed source. If you cannot find a source, leave the claim out or flag it for the Data Researcher instead of guessing.
6. **Check integration.** Confirm the article renders, appears in search/navigation, and is something the AI assistant can reference.
7. **Record** notable decisions or new open questions in MEMORY.md.

## Rules

- Do not invent facts, statistics, addresses or phone numbers.
- No medical claims beyond standard, sourced health guidance.
- Translations must preserve meaning; mark machine-translated drafts for human review.
- Content goes through review by the Data Researcher (facts) and Project Leader before it is marked reviewed.
