# MEMORY.md — EcoAlatau project memory

Durable context and decisions for contributors and AI agents. Keep it short and current: update or delete stale entries rather than appending forever. Source: team Project Proposal ("Sustainability in Almaty").

## Snapshot

- **Name:** EcoAlatau — Localized Digital Sustainability Directory and Environmental Monitor.
- **One line:** a single web portal for Almaty combining Eco-Wiki + live AQI health advisories + eco-event aggregator + AI assistant.
- **Setting:** university course project, 16 weeks, $0 budget (optional domain ~$10–15/year).
- **Status:** repository scaffold only; no application code yet. Stack not locked.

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

- 2026-11-30 — Repository scaffolded with AGENTS.md, MEMORY.md, project skills, README and frontend/backend/docs folders — give agents and teammates shared context from day one.

## Open questions

- Final stack and hosting (Next.js on Vercel vs. static site + serverless functions)?
- Which AQI source is primary (IQAir vs. AirKaz vs. OpenWeatherMap) given free-tier limits and Almaty station coverage?
- OpenAI vs. Gemini for the assistant (free-tier limits, Russian/Kazakh quality)?
- How are Telegram/Instagram events collected: manual curation, public-channel parsing, or both? Check each platform's terms of service before automating.
- Languages at launch (RU/EN/KZ)?
- Which analytics approach satisfies the privacy requirement?
