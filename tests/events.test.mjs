import test from "node:test";
import assert from "node:assert/strict";
import { parseEventDate, upcomingEvents } from "../public/js/events.js";

const ev = (id, start, end) => ({ id, date_start: start, ...(end ? { date_end: end } : {}) });

test("date-only values parse in Almaty time", () => {
  assert.equal(parseEventDate("2026-12-06").toISOString(), "2026-12-05T19:00:00.000Z");
  assert.equal(parseEventDate("2026-12-06", true).toISOString(), "2026-12-06T18:59:59.000Z");
});

test("invalid dates return null", () => {
  assert.equal(parseEventDate("not a date"), null);
  assert.equal(parseEventDate(undefined), null);
});

test("past events are hidden and the rest are sorted by start", () => {
  const now = new Date("2026-12-01T10:00:00+05:00");
  const out = upcomingEvents([ev("later", "2026-12-20"), ev("past", "2026-11-20"), ev("soon", "2026-12-05")], now);
  assert.deepEqual(out.map((e) => e.id), ["soon", "later"]);
});

test("a date-only event stays visible all day", () => {
  const now = new Date("2026-12-06T22:00:00+05:00");
  assert.equal(upcomingEvents([ev("today", "2026-12-06")], now).length, 1);
});

test("a multi-day event is visible until its end date", () => {
  const now = new Date("2026-12-08T09:00:00+05:00");
  assert.equal(upcomingEvents([ev("camp", "2026-12-06", "2026-12-09")], now).length, 1);
});

test("events with an unparseable date are dropped", () => {
  assert.equal(upcomingEvents([ev("bad", "soon")], new Date()).length, 0);
});
