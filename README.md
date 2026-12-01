# EcoAlatau

A localized digital sustainability directory and environmental monitor for Almaty, Kazakhstan.

Almaty residents want to act on waste and air pollution, but the information is scattered: sorting rules are hard to find, cleanup announcements get buried in social feeds, and air-quality apps show numbers without telling you what to do. EcoAlatau puts the useful parts in one place.

**Live site:** https://nurbolat911.github.io/EcoAlatau/ (QR code: [docs/assets/qr-ecoalatau.png](docs/assets/qr-ecoalatau.png))

## Features

- **Eco-Wiki** — verified, easy-to-read guides on waste sorting, local regulations and urban ecology.
- **Live AQI widget** — current PM2.5 / AQI for Almaty with practical health advice.
- **Eco-Event aggregator** — upcoming subbotniks, tree-planting drives and cleanups, with links to the organisers' channels.
- **Chat assistant** — tap one of the ready questions ("Where does a coffee cup go?", "Is the air OK today?") in English, Russian or Kazakh; answers come from the guide (no AI in the MVP).
- **EN / RU / KZ** interface and a light/dark theme.

## Status

MVP prototype for Assignment 4 is live (see the link above). Still to fill in by the team: real upcoming events, and the Google Analytics ID, Google Sheet and survey link in `public/js/config.js`. `npm run validate:release` lists exactly what is missing. What the site measures: [docs/tracking-spec.md](docs/tracking-spec.md).

## Repository layout

```
public/          The site (HTML, CSS, JS) and its content in public/data/
api/             Serverless functions (AQI, AI chat)
scripts/         Data validation
tests/           Unit tests
docs/            Proposal summary, tracking spec, Google Sheet script
.claude/skills/  Project skills for AI agents
AGENTS.md        Instructions for AI agents and contributors
MEMORY.md        Project context and decision log
```

## Getting started

Requirements: Node.js 20+. No dependencies to install.

```bash
npm run dev               # http://localhost:8080 (site + /api/aqi)
npm test                  # unit tests
npm run validate          # check data files
npm run validate:release  # everything required before the pilot
```

Tracking setup: create a GA4 property and deploy [docs/tracking-apps-script.gs](docs/tracking-apps-script.gs) to a Google Sheet, then put both ids and the survey link into `public/js/config.js`. What is measured and why: [docs/tracking-spec.md](docs/tracking-spec.md).

Air quality works without any key (Open-Meteo model estimate). For station data, add a free `IQAIR_API_KEY` or `WAQI_TOKEN` to `.env` locally and to Vercel environment variables (names in `.env.example`). Never commit keys.

Deploy: import the repo in Vercel; `vercel.json` sets the output to `public/` and runs `npm run validate` as the build.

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
