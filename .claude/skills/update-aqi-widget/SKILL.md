---
name: update-aqi-widget
description: Build or change the EcoAlatau live AQI widget — data provider integration, server-side caching, stale-data fallback, and PM2.5 health advisories. Use for any task touching air-quality data or the advice shown with it.
---

# Update the AQI widget

The widget shows current PM2.5 / AQI for Almaty plus an actionable recommendation. It must never break, and it must never mislead.

## Architecture

- The browser (`public/js/air.js`) calls **our own** function `api/aqi` (`/api/aqi`), never the provider directly. Provider keys stay server-side in Vercel env vars.
- Client fallback already exists: `loadAqi()` caches the last good reading in localStorage and returns `state: "stale"` on failure. The function should also cache server-side so a provider outage does not blank the widget for new visitors.
- Advice text lives in `public/data/aqi-advice.json`: `{ "source": {"title","url"}, "tips": { "<band id>": ["tip", ...] } }`, 1-3 tips per band, band ids from `AQI_BANDS` in `air.js`.
- `api/aqi.js` is a thin handler; the logic is in `lib/aqi.mjs` (`createAqiService`). Providers are tried in order: IQAir (`IQAIR_API_KEY`), WAQI (`WAQI_TOKEN`), Open-Meteo (no key, CAMS model estimate). Add a provider by writing a `parseX(json)` function and adding it to `providers()`, with a fixture test in `tests/aqi-api.test.mjs`.
- Normalised shape (the category is computed on the client by `aqiBand()`):
  ```json
  { "aqi": 0, "pm25": 0, "station": "", "source": "", "sourceUrl": "", "fetchedAt": "ISO-8601", "stale": false }
  ```
  `pm25` is optional and must be a concentration in µg/m³ (WAQI's `iaqi.pm25` is an index, so it is not used).
- Run it locally with `npm run dev` (serves the site and `/api/aqi`).

## Rules

1. **Cache with timestamp.** Serve cached data within the TTL; respect the provider's free-tier rate limits.
2. **Fail soft.** If the provider errors or times out, return the last known value with `stale: true` and the original `fetchedAt`. The UI shows "last updated …" and a clear stale marker. If there is no cached value at all, show a neutral "data unavailable" state with a link to an official source — never zeros or fake numbers.
3. **Attribute the source** in the widget, and follow the provider's terms of use.
4. **Advisories** map AQI category → short action text (e.g. moving outdoor exercise indoors, wearing an N95-type respirator during peak smog, keeping windows closed, extra caution for people with asthma and other vulnerable groups). Keep the mapping in one data file, with its source cited, so the Data Researcher can review it. Do not add medical claims beyond that.
5. **Tone:** informative and action-oriented, not alarming (the project exists to reduce "eco-anxiety").
6. **Accessibility:** colour is never the only signal; include text for the category; support screen readers.

## Verify

- Unit-test the normalisation and category mapping, including boundary values.
- Simulate provider failure and confirm the stale/fallback behaviour.
- Check mobile layout and that no key appears in client bundles or the repo.
- Record the chosen provider and any rate limits learned in MEMORY.md.
