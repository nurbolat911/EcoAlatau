---
name: curate-eco-event
description: Add, validate, update or retire events (subbotniks, cleanups, tree-planting, eco campaigns) in the EcoAlatau event aggregator. Use for adding listings, building or running the link-validation script, or weekly curation.
---

# Curate eco-events

The aggregator is a structured, durable calendar that **links out** to the organiser's own channel (Telegram, Instagram, website). We curate; we do not host or run the events.

## Event record

Stored in `public/data/events.json` (MVP: 6-10 real upcoming events):

```json
{
  "id": "kebab-case-slug",
  "title": "Title in English",
  "date_start": "2026-12-06 or 2026-12-06T10:00:00+05:00",
  "date_end": "optional, same format",
  "location": "place as precise as the source gives",
  "organizer": "organisation name",
  "platform": "telegram | instagram | website",
  "source_url": "https://link-to-the-original-announcement",
  "verified_on": "YYYY-MM-DD"
}
```

## Add an event

1. Find the announcement from the organiser's own channel. Copy facts exactly; do not guess dates or places.
2. Fill the record. If a required field is unknown, do not add the event.
3. A human sets `verified_on` only after opening the source and confirming the details. Never add an event nobody checked.
4. The site hides events automatically once `date_end` (or `date_start`) has passed. `npm run validate:release` fails while past events are still in the file, so remove them.

## Validation script (Risk 3 mitigation)

- Check that each `source_url` responds, dates parse, required fields exist, and no duplicates (same organiser + title + date).
- Flag events whose `date_end` has passed → `status: past`; hide them from the upcoming feed but keep them in the archive.
- Report broken links for manual review instead of silently deleting.
- Respect robots.txt and each platform's terms. Prefer manual curation or official feeds; do not scrape private content or bypass login walls.

## Weekly curation (Community Outreach & Content Manager)

- Re-check upcoming events' links and details; update or cancel as needed.
- Add new announcements from partner channels ("Recycle Бірге" and others).
- Track outbound clicks (aggregate counts only) toward the pilot goal of 20–30 click-throughs.

## Rules

- Never publish personal data of organisers or volunteers beyond what the organiser published publicly for the event.
- Mark unverifiable or suspicious listings and exclude them.
- Record process decisions (sources, cadence, tooling) in MEMORY.md.
