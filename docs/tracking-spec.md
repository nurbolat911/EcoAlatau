# Tracking spec: what the MVP measures

Assignment 4 grades the prototype on whether every idea can be tested **separately** and the results are **visible in numbers**. Each part of the site therefore has its own question, its own events and its own metric. Never combine them into one "how do you like the site" score.

All events go through `track(part, event, params)` and land in two places: Google Analytics (as `<part>_<event>`) and a Google Sheet (columns `ts | sid | part | event | data`). `sid` is a random anonymous id per browser. No accounts, no personal data. Every record's `data` also carries `lang` (en/ru/kk), so any metric can be split by interface language.

## Events

| Part | Event | When | `data` fields |
|---|---|---|---|
| site | `visit` | page load | `viewport` (mobile/desktop), `theme` (light/dark) |
| site | `language_change` | EN / RU / KZ switch | `to` (en/ru/kk) |
| site | `theme_change` | light/dark toggle | `to` (light/dark) |
| site | `survey_click` | survey link clicked | |
| wiki / air / events | `section_view` | section is 40% visible, once per page load | |
| wiki | `search` | 0.8 s after typing stops, or on submit | `query`, `results` |
| wiki | `search_no_results` | a search that found nothing | `query` |
| wiki | `card_open` | a card is expanded | `card_id` |
| wiki | `feedback` | "Was this helpful?" Yes/No | `card_id`, `helpful` (yes/no), `query` |
| air | `data_shown` | reading displayed | `state` (live/stale/unavailable), `band` |
| air | `advice_open` | "What should I do?" expanded | `band` |
| events | `click_organizer` | "Go to organizer" clicked | `event_id`, `platform` |
| chat | `open` | chat panel opened | |
| chat | `question` | question sent | `query`, `answer` (found/multiple/not_found/air/events/help), `card_id`, `via` (typed/chip/related) |
| chat | `feedback` | 👍 / 👎 on an answer | `helpful` (yes/no), `answer`, `card_id` |
| chat | `open_card` | "Open the card" in a chat answer | `card_id` (also logs `wiki card_open` with `from: chat`) |

## One question per part

| Part | Assumption being tested | Metric | Proposed success threshold |
|---|---|---|---|
| Eco-Wiki | Students can find where an item goes | Share of searches with results = (`search` with `results` > 0) / `search`. Share of `helpful = yes` among `feedback`. | at least 80% each |
| Eco-Wiki | The guide covers what students actually ask | Distinct `search_no_results` queries (becomes the backlog of new cards) | falling week over week |
| Air quality | Students read the advice, not just the number | Sessions with `advice_open` / sessions with `air section_view` | team to set after the first 2 days |
| Events | Students go from the feed to organizers | Unique `sid` with `click_organizer` | 20-30 users (proposal target) |
| Chat assistant | Students prefer asking in a chat over searching, and the answers help | Share of sessions with `chat question`; share of questions answered (`answer` not `not_found`); `helpful = yes` share; correct answers on the fixed question set (`docs/chat-test-questions.json`) | at least 16/20 correct; at least 80% helpful |
| Whole site | People find it and use it | Unique `sid` with `visit` | 50-70 in 4 weeks (proposal target) |
| Whole site | Satisfaction | Survey average | at least 4/5 |
| Languages | Students want the site in Russian or Kazakh | Share of sessions whose records carry `lang` ru or kk; `language_change` counts | observe only (no threshold) |

Thresholds are proposals taken from the project proposal and the Assignment 4 examples. The team confirms them in the pilot plan; change them in one place (this table) and in the deck.

## How to read the numbers

Open the Sheet and add a pivot table: rows `part`, `event`; values count of `ts`; and count unique `sid`. For per-card or per-event detail, filter by `event` and read the `data` column. Take a screenshot of the pivot and of the Google Analytics Events report for the presentation.

## Privacy

Search queries are free text, so people can type anything. The Sheet is private to the team; do not publish raw queries. Cap is 200 characters per value. The footer tells visitors what is counted.
