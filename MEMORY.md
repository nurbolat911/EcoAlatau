# MEMORY.md — EcoAlatau project memory

Durable context and decisions for contributors and AI agents. Keep it short and current: update or delete stale entries rather than appending forever. Source: team Project Proposal ("Sustainability in Almaty").

## Snapshot

- **Name:** EcoAlatau — Localized Digital Sustainability Directory and Environmental Monitor.
- **One line:** a single web portal for Almaty combining Eco-Wiki + live AQI health advisories + eco-event aggregator + AI assistant.
- **Setting:** university course project, 16 weeks, $0 budget (optional domain ~$10–15/year).
- **Status (2026-11-30):** MVP step 1 done: site skeleton with Wiki search, AQI display with stale fallback, events feed, and full click/search/rating tracking. Content (wiki cards, real events, AQI advice), the AQI API function, the AI assistant and tracking config are still missing; `npm run validate:release` lists exactly what.

## Assignment 4 (Week 10): Prototype & Pilot Plan

- Deliverables: a working MVP (2-3 min demo) and a pilot plan deck (PPT, 4-5 min).
- Grading: prototype quality and testability 25%, **testing plan 50%**, communication 25%. A beautiful prototype with a weak testing plan scores low.
- Pilot plan must cover: what it is, who it is for, how it works, the problem, 2-3 indicators, success thresholds, what we expect to learn; and WHO / WHERE / WHEN / HOW MANY / HOW / WHAT DATA.
- Team MVP brief (Alimkhan): English only, opens by link and QR on a phone, 4 parts. Wiki: 15-25 "item → where it goes" cards with a source each. Air: real Almaty AQI, update time, 2-3 tips, last value if loading fails. Events: 6-10 real upcoming events collected by hand, "Go to organizer" button. AI: answers only from the Wiki, links the card, says honestly when it doesn't know, at least 16/20 test questions correct. Plus GA and a short survey.
- Not in scope: accounts, automatic Telegram/Instagram collection, a map of collection points, RU/KZ versions, polished design.
- Ready check: works on any phone by link; all 4 parts on real data; AI 16/20; numbers visible in GA or the Sheet; 3 people outside the team complete "find where a cup goes, check the air, open an event" without help; backup video recorded.

## Problem (why this exists)

- Almaty has a municipal solid waste problem, littering, and severe seasonal air pollution in the heating season.
- Root cause the project targets: an *information and education gap*, not lack of willingness. Residents lack one structured place for sorting guidelines, community events and actionable AQI guidance.
- Evidence cited in the proposal (verify before quoting publicly): Narkhoz University survey (Bitakhan & Aitbayeva) — 50% rate public eco-awareness "average", 30% "low"; 35 t of waste collected in Trans-Ili Alatau (Oct 2022) and 600 kg in Gorelnik/Ayusai gorges (Apr 2024); ~50% of Almaty MSW is wet organics; Exclusive.kz reporting on the $280M incineration project.

## Users and stakeholders

- **Primary users:** students, youth and young professionals, 16–45, Almaty (all 8 districts; pilot density at university campuses).
- **Pilot size:** 300–500 users; addressable pool ~15,000–20,000.
- **Stakeholders:** InnoTech academic community (pilot users, wiki contributors, testers); local eco-organisations such as "Recycle Бірге" (event partners); air-quality data providers (IQAir / AirKaz / Kazhydromet / OpenWeatherMap).

## Differentiation (keep the product honest to this)

- Air monitors only diagnose → we pair AQI with advice and local action (anti "eco-anxiety").
- Navigation apps (2GIS, Ecosen) lack education/community → we add Eco-Wiki and events.
- Social feeds (Instagram/Telegram) bury notices → we give a structured, durable calendar.

## Scope

In: Eco-Wiki, AQI widget, event aggregator (curated links), AI assistant, fallback FAQ.
Out (unless the team decides otherwise): user accounts, hosting events/ticketing, physical waste handling, mobile native apps, paid services.

## Success indicators (pilot, first 4 weeks)

- 50–70 unique visitors
- 20–30 click-throughs from the events feed to partner Telegram/Instagram
- 80–100 AI assistant interactions, ≥80% resolution for navigation and sorting questions

## Risks and agreed mitigations

| Risk | Likelihood / Impact | Mitigation |
|---|---|---|
| Low initial engagement | Medium / High | Campus campaign with eco-clubs and administration, QR codes on notice boards, cross-promotion with Telegram/Instagram eco-communities |
| AQI feed or AI latency/downtime | Low / Medium | Timestamped AQI cache showing last known value; static FAQ fallback for the assistant |
| Event content decay / unverified listings | Low / Medium | Automated link validation script + weekly manual curation by the Community Outreach lead |

## Timeline

- Weeks 1–3: research and data collection, solution selection
- Weeks 4–6: stakeholder and marketing communication
- Weeks 7–10: UI/UX design and front-end prototype
- Weeks 11–13: testing, AI implementation, user feedback
- Weeks 14–16: final project and impact pitch

## Team

Barat Alimkhan (lead/research) · Niyazbek Damir (AI) · Shakenov Tamerlan (UI/UX + frontend) · Ansar Altynbekov (data research) · Suiyeubayev Tamerlan (outreach + content).

## Decisions log

Format: `YYYY-MM-DD — decision — why`.

- 2026-11-30 — Repository scaffolded with AGENTS.md, MEMORY.md, project skills, README and docs — give agents and teammates shared context from day one.
- 2026-11-30 — MVP stack: static HTML/CSS/ES modules in `public/` + Vercel functions in `api/`, no framework or build step — fastest path to a working, phone-friendly link in the Week 10 timeframe; nothing to install for teammates.
- 2026-11-30 — Tracking goes to both GA4 and a Google Sheet (Apps Script) — GA for the presentation screenshots, the Sheet for exact per-card and per-event counts and raw search queries.
- 2026-11-30 — Content lives in `public/data/*.json` and is gated by `npm run validate:release` — stops fake, past or uncited content from reaching the pilot.
- 2026-11-30 — Added an EN / RU / KZ language switch and a light/dark theme toggle at the team's request, although the original MVP brief listed RU/KZ as out of scope. UI strings live in `public/js/i18n.js`; content translations sit in each record's `i18n` block with English fallback. Release requires RU and KZ for every wiki card and every advice band; events may stay untranslated. Choice is kept per browser (localStorage) and `?lang=ru|kk|kz` works for QR codes. Every tracking record includes `lang`.
- 2026-11-30 — Kazakh dates are formatted by hand (`formatDate` in i18n.js) because many browsers lack Kazakh month names and print "2026 M11 30".
- 2026-11-30 — RU and KZ strings were written by the AI assistant: a native speaker on the team should proofread `i18n.js` and card translations before the pilot.
- 2026-11-30 — 20 Eco-Wiki cards written (EN/RU/KZ). Each card makes only claims found in its one cited source; older sources carry a "check before going" note. Sources: The Steppe (Feb 2023) container rules and points; Sxodim (Sep 2023) glass points; Bizmedia (Jun 2025) medicine boxes in 36 polyclinics; Almaty.tv (Sep 2026) FABRIQA textile containers; El.kz (Aug 2023) mercury collectors; ECO.ALM map (2026) for batteries, e-waste, Tetra Pak, styrofoam, can machines. Gaps with no solid source yet: food waste, plastic bags/film, pizza boxes, car batteries. The Technodom battery eco-box programme could not be confirmed as still running, so it is not used.
- 2026-11-30 — Chat assistant ships **without AI** (team decision: MVP = simplest thing that tests the idea). It is a chat with 8 ready questions (`public/data/chat-questions.json`, EN/RU/KZ) whose answers come from wiki cards, the air block and the events feed. A free-text matcher was built first and then removed as more than the MVP needs. UI calls it "Ask a question", not AI. The pilot plan must not claim an LLM assistant.
- 2026-11-30 — AQI: `api/aqi.js` (Vercel function, logic in `lib/aqi.mjs`) tries IQAir (if `IQAIR_API_KEY`), then WAQI (if `WAQI_TOKEN`), then Open-Meteo (no key). Without keys the reading is a **CAMS model estimate**, labelled "Open-Meteo (CAMS model)", not a station measurement; Almaty's winter smog is very local, so get a free IQAir or WAQI key for station data before the pilot. Cache: 15 min in the function plus 10 min CDN; on provider failure the last reading is served marked stale; older than 3 h counts as stale. First live check (2026-11-30 22:00 Almaty): AQI 110, PM2.5 42.1.
- 2026-11-30 — AQI advice (`public/data/aqi-advice.json`, EN/RU/KZ) follows the US EPA/AirNow Air Quality Guide for Particle Pollution (Feb 2023); N95 and closed-windows tips follow AirNow "When Smoke is in the Air". The site uses the US EPA AQI scale, so the guidance matches.
- 2026-11-30 — `npm run dev` now runs `scripts/dev-server.mjs` (static files + api functions, reads `.env`); Vercel build runs `npm run validate` and serves `public/` (`vercel.json`).
- 2026-11-30 — Visual refresh (impeccable `animate` + `bolder` on the existing green identity, not a new visual world). Full-bleed hero photo of Almaty and the Alatau; its haze, blur and desaturation follow the live AQI, so the mountains "disappear" on smoggy days (the one focal animation). AQI number counts up, a 6-band scale marker settles, chat panel grows from its button, new chat messages slide in, cards expand smoothly, language/theme switches crossfade (View Transitions). All respect prefers-reduced-motion. Display font Rubik (self-hosted, OFL) because it covers all Kazakh letters; Unbounded was rejected for missing ә ғ қ ң ө ұ ү һ. Icons are authored SVG (`public/js/icons.js`), no emoji. Photos: Unsplash License, credited on the page and in `public/img/CREDITS.md`.
- 2026-11-30 — Pilot plan deck `docs/EcoAlatau-pilot-plan.pptx` (9 slides, speaker notes, Arial/Calibri so it renders on any PowerPoint): problem, MVP with real phone screenshots, H1-H4, two-phase design table (WHO/WHERE/WHEN/HOW MANY/HOW/WHAT DATA), Phase A tasks, indicators and thresholds, learn→act table, risks and timeline. Text source is `docs/pilot-plan.md`; screenshots in `docs/assets/screens/`. Checked through an HTML preview (no LibreOffice on this machine), not in real PowerPoint.
- 2026-12-01 — **Deployed** to GitHub Pages: https://nurbolat911.github.io/EcoAlatau/ (workflow `.github/workflows/pages.yml` publishes `public/` after tests and `npm run validate` pass on every push to the default branch). The repo is **public** because free Pages requires it. Before publishing, commit author emails in all history were rewritten to the GitHub noreply address (the author's university email was in them) and the branch was force-pushed while the repo was still private. Pages has no `/api/aqi`, so the browser falls back to Open-Meteo directly (same CAMS estimate). Vercel was dropped: it needed a new account.
- 2026-11-30 — **Competitor found: ecoalm.com ("ECO.ALM — Recycling Guide for Almaty")**, a live RU/KZ site with item search, a drop-off map of ~27 points and a planned pickup service. This weakens the proposal's "first local platform" claim. Our difference to stress in the pilot plan: one place that also covers air quality advice, eco-events and an AI assistant, plus measured learning. Consider contacting them as a partner rather than ignoring them.

## Open questions

- Who registers the free IQAir (or WAQI) key so the widget shows station data instead of the model estimate?
- Should an LLM ever be added to the chat after the pilot (OpenAI vs. Gemini, cost, RU/KZ quality)?
- How are Telegram/Instagram events collected: manual curation, public-channel parsing, or both? Check each platform's terms of service before automating.
- Which analytics approach satisfies the privacy requirement?
