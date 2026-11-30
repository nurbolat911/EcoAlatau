# EcoAlatau: Prototype and Pilot Plan (Assignment 4, Week 10)

Source text for the pilot-plan deck (`docs/EcoAlatau-pilot-plan.pptx`). Dates are proposed; the team confirms them.

## 1. What it is

A mobile web app for Almaty in English, Russian and Kazakh, opened by link or QR code. No install, no account. Four parts, each built to test one idea:

| Part | What a student can do | What it measures |
|---|---|---|
| Sorting guide (Eco-Wiki) | Search 20 items ("coffee cup", "batteries"), see where each goes in Almaty, with a source on every card | searches, "not found" queries, card opens, "Was this helpful?" |
| Air quality | Live Almaty AQI with update time and what to do for each level (US EPA guidance); last known value if the feed fails | advice opened per AQI level |
| Eco-events | Real upcoming cleanups and drives collected by hand from Telegram/Instagram, "Go to organizer" button | clicks per event |
| Chat assistant | Tap one of 8 ready questions in any of the 3 languages and get the answer from the guide (no AI in this pilot) | which questions are tapped, 👍/👎 |

Every action is logged anonymously to Google Analytics and a Google Sheet, tagged with the part and the interface language.

## 2. Who it is for and the problem

Students and young residents of Almaty (16-45), starting with the InnoTech campus. Almaty has a waste-sorting knowledge gap and severe winter smog: in a Narkhoz University survey, 50% of residents rate public eco-awareness as "average" and 30% as "low". The information exists but is scattered: sorting guides (e.g. ECO.ALM), air monitors (IQAir), and cleanup announcements buried in Telegram/Instagram feeds. EcoAlatau puts the three daily questions in one place: where does this go, is the air OK, what can I join.

## 3. Hypotheses (one per part, tested separately)

| # | Hypothesis | Tested by |
|---|---|---|
| H1 Guide | Students can find where an item goes in under a minute without help | Task 1 completion and time; search success rate |
| H2 Air | Pairing the AQI number with advice makes students read the advice, not just the number | Task 2 answer; advice-open rate |
| H3 Events | A structured feed moves students to the organizer's channel | Task 3 completion; unique "Go to organizer" clicks |
| H4 Chat | Students use a chat with ready questions, and its answers help | Task 4 completion; share of sessions using the chat; 👍 share |

## 4. Pilot design

Two phases: a moderated test to see how students use it, then an open pilot to see whether they use it on their own.

| | Phase A: moderated task test | Phase B: open pilot |
|---|---|---|
| WHO | Students not on the team who have not seen the prototype; recruited via the eco-club and course chats; mix of RU-, KZ- and EN-preferring | Anyone on campus who scans a QR code or opens the link from eco-club channels |
| WHERE | InnoTech campus (library / coworking), on the participant's own phone | Real use: posters near recycling bins, cafeteria, dorm notice boards; eco-club Telegram |
| WHEN (proposed) | Week 11: 7-9 Dec 2026, about 12 minutes per person | Weeks 11-13: 10-23 Dec 2026 (2 weeks); analysis 24-27 Dec |
| HOW MANY | 12 participants | At least 50 unique visitors (proposal target 50-70); at least 20 survey responses |
| HOW | 3-question sorting quiz, 4 tasks, a 1-5 rating after each task, the same quiz again, 2 open questions. The moderator reads a script and does not help | Students use the site on their own; survey link in the footer and on posters |
| WHAT DATA | Observation sheet (success, time, errors, quotes), quiz scores, ratings, tracking log | Tracking log (GA + Sheet), survey (1-5 per part, overall, "would use again", preferred language) |

Phase A tasks:

1. You finished a takeaway coffee. Find out where the cup goes.
2. Check the air in Almaty now. What should a friend with asthma do today?
3. Find a cleanup you could join and open the organizer's page.
4. Use the chat to find out where to hand in old batteries.

## 5. Indicators and success thresholds

Three headline indicators:

| Indicator | Threshold | Data |
|---|---|---|
| Task completion without help (Phase A) | at least 80% of participants complete each of tasks 1-4 | observation sheet |
| Answer success (Phase B) | at least 80% of guide searches find a card, and at least 80% of "helpful" ratings (guide and chat) are positive | tracking log |
| Satisfaction | average at least 4 out of 5, overall and for each part | survey + task ratings |

Supporting indicators, one per part:

- Guide: median time for task 1 under 60 seconds.
- Air: at least 25% of visitors who see the air block open the advice (first benchmark, to be adjusted after 2 days).
- Events: at least 20 unique visitors click "Go to organizer" (proposal target 20-30).
- Chat: at least 30% of visitors open the chat (first benchmark); the most-tapped questions tell us what to put on the home screen.
- Knowledge: average quiz score rises from before to after Phase A.

## 6. What we expect to learn, and what we will do

| If we see | We learn | We will |
|---|---|---|
| Many "not found" searches | Which items students actually throw away that we miss | Add cards for the top missing items |
| Low advice-open rate | Students glance at the number only | Show the top tip without a tap |
| Few organizer clicks | The feed informs but does not move people | Test reminders or a "join with friends" share |
| Chat used more than search, or the reverse | Which way students prefer to find answers | Put the preferred one first; if the chat wins, consider adding free-text questions or AI after the pilot |
| Many RU/KZ sessions | Language matters for uptake | Prioritise translation review and RU/KZ content |
| Satisfaction under 4 for one part | That part is the weak link | Follow-up interviews on that part only |

## 7. Risks to the pilot

| Risk | Mitigation |
|---|---|
| Low traffic in Phase B | QR posters at bins and cafeteria, eco-club and course channels, reminder after one week |
| Not enough real events | Outreach lead collects 6-10 events weekly; site hides past events automatically |
| Air value is a model estimate | Get a free IQAir or WAQI key for station data before Phase B |
| Moderator bias, small sample | Written script, no hints; report results as counts, not only percentages |

Ethics: no accounts and no personal data; participants in Phase A give verbal consent and can stop at any time; raw search queries stay inside the team.

## 8. Timeline to the pilot

- Week 10 (now, 30 Nov - 6 Dec): add real events, tracking IDs and survey, deploy, record backup video, dry run with 3 people.
- Week 11 (7-9 Dec): Phase A sessions; fix the worst problems.
- Weeks 11-13 (10-23 Dec): Phase B open pilot.
- Week 13 (24-27 Dec): analysis; screenshots of GA and the Sheet for the final pitch.
