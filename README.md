# EcoAlatau

A localized digital sustainability directory and environmental monitor for Almaty, Kazakhstan.

Almaty residents want to act on waste and air pollution, but the information is scattered: sorting rules are hard to find, cleanup announcements get buried in social feeds, and air-quality apps show numbers without telling you what to do. EcoAlatau puts the useful parts in one place.

## Features

- **Eco-Wiki** — verified, easy-to-read guides on waste sorting, local regulations and urban ecology.
- **Live AQI widget** — current PM2.5 / AQI for Almaty with practical health advice.
- **Eco-Event aggregator** — upcoming subbotniks, tree-planting drives and cleanups, with links to the organisers' channels.
- **AI assistant** — a chat widget for site navigation and sorting questions, with a static FAQ fallback.

## Status

Early scaffold. There is no application code yet and the stack is not locked (see [MEMORY.md](MEMORY.md), *Open questions*).

## Repository layout

```
frontend/        UI
backend/         Serverless API routes and scripts
docs/            Proposal summary and notes
.claude/skills/  Project skills for AI agents
AGENTS.md        Instructions for AI agents and contributors
MEMORY.md        Project context and decision log
```

## Getting started

1. Copy `.env.example` to `.env` and fill in the keys you have (never commit `.env`).
2. Install and run instructions will be added here once the stack is chosen.

## Team

| Name | Role |
|---|---|
| Barat Alimkhan | Project Leader & Researcher |
| Niyazbek Damir | AI Specialist |
| Shakenov Tamerlan | UI/UX Designer & Frontend Developer |
| Ansar Altynbekov | Data Researcher |
| Suiyeubayev Tamerlan | Community Outreach & Content Manager |

## Contributing

Read [AGENTS.md](AGENTS.md) first. Use a feature branch, keep changes small, and never commit secrets.
