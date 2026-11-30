// Event feed rules: only real, upcoming events are ever shown.
const TZ_OFFSET = "+05:00"; // Almaty (UTC+5)

// Date-only values ("2026-12-06") count until the end of that day, Almaty time.
export function parseEventDate(value, endOfDay = false) {
  if (typeof value !== "string" || !value) return null;
  const s = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T${endOfDay ? "23:59:59" : "00:00:00"}${TZ_OFFSET}`
    : value;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function upcomingEvents(events, now = new Date()) {
  return events
    .filter((e) => {
      const end = parseEventDate(e.date_end ?? e.date_start, true);
      return end !== null && end >= now;
    })
    .sort((a, b) => parseEventDate(a.date_start) - parseEventDate(b.date_start));
}
