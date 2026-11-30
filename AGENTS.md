# AGENTS.md — EcoAlatau

Instructions for AI coding agents (and humans) working in this repository.

## Project

**EcoAlatau** is a localized sustainability web portal for Almaty, Kazakhstan. It combines four things in one interface:

1. **Eco-Wiki** — open-access directory of verified guides: waste sorting rules, local regulations, urban ecology facts.
2. **Live AQI widget** — real-time PM2.5 / AQI for Almaty with actionable health advice (indoor sports, N95, sealing windows, vulnerable groups).
3. **Eco-Event aggregator** — an "Announcements" feed of subbotniks, tree-planting drives and cleanups, curated from local Telegram/Instagram channels. Links out to the source; we do not host the events.
4. **AI assistant widget** — side chatbot (OpenAI/Gemini REST API) for site navigation and eco-sorting questions.

Audience: Almaty students and youth (16–45). Pilot: 300–500 users on a university campus. Context and decisions live in [MEMORY.md](MEMORY.md); the source proposal is summarised in [docs/proposal-summary.md](docs/proposal-summary.md).

## Constraints that shape every decision

- **$0 budget.** Free tiers only (Vercel / GitHub Pages, free API tiers). Do not add paid services or dependencies that need a paid plan.
- **16-week course timeline.** Prefer the simplest thing that works. No speculative infrastructure.
- **Digital aggregator only.** No user accounts or personal data collection unless the team decides otherwise; keep the privacy surface minimal.
- **Local relevance.** Content is Almaty-specific. The site has an EN / RU / KZ switch (English default) and a light/dark toggle. Any new UI text goes into all three languages in `public/js/i18n.js` (a test enforces matching keys); content translations go in the record's `i18n` block.

## Repository layout

```
public/            Static site served as-is (no build step): index.html, styles.css, js/, data/
public/data/       wiki.json, events.json, aqi-advice.json (content lives here, not in code)
api/               Vercel serverless functions: aqi.js (thin handler)
lib/               Server-side logic used by api/ (aqi.mjs: provider chain, cache, stale fallback)
scripts/           validate-data.mjs (structure check and release gate)
tests/             node:test unit tests (*.test.mjs); fixtures are fake and never ship
docs/              Proposal summary, tracking spec, Google Sheet Apps Script
.claude/skills/    Project skills (see below)
AGENTS.md          This file
MEMORY.md          Project context and decision log
```

**Stack (decided for the MVP):** plain HTML/CSS/ES modules, no framework, no build step; Vercel free tier for hosting and `api/` functions. Commands: `npm run dev` (site + `/api/aqi` on :8080), `npm test`, `npm run validate`, `npm run validate:release` (must pass before the pilot: 15-25 wiki cards, 6-10 upcoming events, advice for every AQI band, tracking config set).

**MVP rule (Assignment 4):** every feature exists to answer one question and must be counted. All user actions go through `track(part, event, params)` in `public/js/tracker.js`; see [docs/tracking-spec.md](docs/tracking-spec.md). Do not add a feature without adding its events. Build DOM with `textContent`, never `innerHTML`, for anything that comes from data files.

## Non-negotiable engineering rules

- **Secrets:** API keys (IQAir/AirKaz/OpenWeatherMap, OpenAI/Gemini) live in environment variables only. Never commit them; never call paid/keyed APIs directly from the browser — go through a server route. Keep a `.env.example` with variable names and no values.
- **AQI resilience (Risk 2):** every AQI response is cached with a timestamp. If the live feed fails, show the last known value with its timestamp and a clear "stale" label. Never show an empty or broken widget.
- **AI fallback (Risk 2):** if the LLM call fails or times out, the assistant falls back to a static FAQ menu so navigation still works.
- **Chat assistant:** for the MVP it is **rule-based, with no AI model** (`public/js/chat.js`): it matches the question to Eco-Wiki cards in any of the three languages, routes air and event questions to those sections, and says "not in the guide" instead of guessing. Do not label it "AI" in the UI while no model is behind it. `docs/chat-test-questions.json` is the fixed question set; `npm test` fails below 16/20 or if a suggestion chip breaks. If an LLM is added later, it must keep the same rules: answer only from cards, link the card, never invent sorting rules, no medical advice beyond the AQI guidance.
- **Events integrity (Risk 3):** every event has a source link, a date, and a `verified` flag. Links are validated by script; unverified or expired events are not shown. See the `curate-eco-event` skill.
- **Content accuracy:** Eco-Wiki articles need a cited source. No uncited regulatory claims. See the `add-eco-wiki-article` skill.
- **Accessibility and performance:** mobile-first (students use phones), readable contrast, keyboard-navigable widgets, no blocking third-party scripts.
- **Don't fabricate data.** No invented AQI numbers, events, or statistics in code or content. Placeholder data must be clearly marked and removed before release.

## Workflow

- Work on a feature branch; keep PRs small and focused. Branch naming: `feat/…`, `fix/…`, `content/…`, `docs/…`.
- Commit messages: imperative, short subject, body if the *why* isn't obvious.
- Before handing off: run build, lint and tests if they exist; say clearly what you ran and what you did not.
- Don't add dependencies without a one-line justification in the PR/commit.
- When you learn something a future contributor needs (a decision, an API quirk, a rate limit), add it to MEMORY.md.

## Team roles (who to loop in)

| Area | Owner |
|---|---|
| Direction, research, reviews | Barat Alimkhan (Project Leader & Researcher) |
| AI assistant, prompts, LLM integration | Niyazbek Damir (AI Specialist) |
| UI/UX, frontend | Shakenov Tamerlan (UI/UX Designer & Frontend Developer) |
| Data sources, AQI, Eco-Wiki facts | Ansar Altynbekov (Data Researcher) |
| Events curation, partners, outreach | Suiyeubayev Tamerlan (Community Outreach & Content Manager) |

## Skills

Project skills live in `.claude/skills/`:

- `add-eco-wiki-article` — add or update an Eco-Wiki entry
- `update-aqi-widget` — work on AQI data, caching and health advisories
- `curate-eco-event` — add, validate or retire events in the aggregator

## Success metrics to keep in mind

Pilot (first 4 weeks): 50–70 unique visitors; 20–30 click-throughs from the events feed to partner channels; 80–100 AI interactions with ≥80% resolution on navigation and sorting questions. Add lightweight, privacy-respecting analytics (aggregate counts, no personal identifiers) so these can be measured.
