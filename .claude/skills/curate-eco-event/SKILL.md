---
name: curate-eco-event
description: Add, validate, update or retire events (subbotniks, cleanups, tree-planting, eco campaigns) in the EcoAlatau event aggregator. Use for adding listings, building or running the link-validation script, or weekly curation.
---

# Curate eco-events

The aggregator is a structured, durable calendar that **links out** to the organiser's own channel (Telegram, Instagram, website). We curate; we do not host or run the events.

## Event record

```yaml
id:                 # stable slug
title:
date_start:         # ISO-8601, Asia/Almaty
date_end:
location:           # district / place, as precise as the source gives
organizer:          # e.g. a local eco-organisation
source_url:         # link to the original announcement
category: subbotnik | cleanup | tree-planting | workshop | campaign | other
language: ru | kk | en
verified: false     # true only after a human checked the source
verified_by:
verified_on:
status: upcoming | past | cancelled
```

## Add an event

1. Find the announcement from the organiser's own channel. Copy facts exactly; do not guess dates or places.
2. Fill the record. If a field is unknown, leave it empty rather than inventing it.
3. A human sets `verified: true` after confirming the source and that it looks legitimate and safe.
4. Show only `verified` and `upcoming` events in the public feed.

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
