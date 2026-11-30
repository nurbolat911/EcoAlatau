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
- **Local relevance.** Content is Almaty-specific. UI languages: Russian, Kazakh, English (Russian first, then English; Kazakh as content allows).

## Repository layout

```
frontend/   UI (Eco-Wiki pages, AQI widget, events feed, chat widget)
backend/    Serverless API routes / scripts (AQI proxy+cache, AI proxy, event validation)
docs/       Proposal summary, architecture notes, content guidelines
.claude/skills/   Project skills (see below)
AGENTS.md   This file
MEMORY.md   Project context and decision log
```

Stack is not locked yet. Default proposal: a Next.js (or similar) app on Vercel with serverless API routes. If you pick or change the stack, record it in MEMORY.md under *Decisions*.

## Non-negotiable engineering rules

- **Secrets:** API keys (IQAir/AirKaz/OpenWeatherMap, OpenAI/Gemini) live in environment variables only. Never commit them; never call paid/keyed APIs directly from the browser — go through a server route. Keep a `.env.example` with variable names and no values.
- **AQI resilience (Risk 2):** every AQI response is cached with a timestamp. If the live feed fails, show the last known value with its timestamp and a clear "stale" label. Never show an empty or broken widget.
- **AI fallback (Risk 2):** if the LLM call fails or times out, the assistant falls back to a static FAQ menu so navigation still works.
- **AI behavior:** the assistant answers eco/sorting/navigation questions, cites Eco-Wiki pages when it can, and says so when it is unsure instead of guessing. It must not give medical advice beyond the standard AQI guidance shown in the widget.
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
