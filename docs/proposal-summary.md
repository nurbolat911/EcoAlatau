# Proposal summary — Sustainability in Almaty

Condensed from the team's "Project Proposal" PDF. The PDF remains the source of truth; keep it with the course submission, not necessarily in this repo.

## Problem

Almaty faces a municipal solid waste crisis, urban and mountain-zone littering, and hazardous seasonal air pollution. A key driver is an information and education gap: residents lack a centralized, structured digital tool for sorting guidelines, community eco-events and actionable air-quality guidance.

## Affected groups

All residents (respiratory health, sanitation), local recycling enterprises (shortage of pre-sorted material), and the Trans-Ili Alatau mountain ecosystem (illegal dumping).

## Existing solutions and gap

| Solution | Strength | Limitation |
|---|---|---|
| 2GIS, Ecosen | City-wide point and infrastructure data | Transactional; no community, events, AQI or education |
| "Recycle Бірге" (Instagram/Telegram) | Grassroots mobilisation, cleanups | Fragmented; notices get buried |
| IQAir, AirKaz | Accurate real-time air metrics | Diagnoses without actions; risks eco-anxiety |

Gap: no unified, low-friction ecosystem for the behaviour of students and urban youth.

## Solution

An interactive Eco-Wiki portal with: (1) Eco-Wiki directory, (2) live AQI widget with health recommendations, (3) event aggregator, (4) embedded AI assistant (OpenAI/Gemini REST API).

## Objectives

1. Deploy an open-access Eco-Wiki with a live AQI widget.
2. Increase participation by aggregating and redirecting users to verified eco-events.
3. Improve eco-literacy with an AI assistant for navigation and ecology questions.

## Success indicators (4-week pilot)

- 50–70 unique visitors
- 20–30 click-throughs to partner Telegram/Instagram
- 80–100 AI interactions, ≥80% query resolution

## Feasibility

Technical: free-tier hosting (Vercel/GitHub Pages), open weather/AQI APIs, REST-integrated AI. Financial: $0 (optional domain ~$10–15/year). Legal: digital aggregator of open public data, no physical waste handling.

## Risks

Low engagement (medium/high) · API downtime or AI latency (low/medium; cache + static FAQ fallback) · aggregator content decay (low/medium; validation script + weekly curation).

## Timeline (16 weeks)

1–3 research · 4–6 stakeholder and marketing communication · 7–10 design and prototype · 11–13 testing and feedback · 14–16 final pitch.
