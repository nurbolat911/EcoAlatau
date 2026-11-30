import { CONFIG } from "./config.js";
import { createTracker, initGA } from "./tracker.js";
import { searchCards } from "./search.js";
import { upcomingEvents } from "./events.js";
import { aqiBand, loadAqi } from "./air.js";

initGA();
const track = createTracker();

// ---------- helpers ----------
// DOM is built with textContent only (never innerHTML) so data files cannot inject markup.
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(typeof c === "object" && c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}

const safeUrl = (u) => {
  try {
    return ["http:", "https:"].includes(new URL(u).protocol) ? u : "#";
  } catch {
    return "#";
  }
};

async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

function localStore() {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

const fmtDateTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Almaty" });
const fmtDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Almaty" });
const formatWhen = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? fmtDate.format(new Date(`${v}T12:00:00+05:00`)) : fmtDateTime.format(new Date(v)));

// ---------- Eco-Wiki ----------
async function initWiki() {
  const root = document.getElementById("wiki-root");
  let cards;
  try {
    cards = await fetchJson("data/wiki.json");
  } catch {
    root.replaceChildren(h("p", { class: "notice" }, "The guide could not be loaded. Please refresh the page."));
    return;
  }

  const input = h("input", { id: "wiki-q", type: "search", placeholder: "e.g. coffee cup, batteries", autocomplete: "off", "aria-label": "Search items" });
  const status = h("p", { class: "muted", "aria-live": "polite" });
  const list = h("div", { class: "cards" });
  const voted = new Set();
  let currentQuery = "";
  let lastTracked = "";
  let timer;

  const card = (c) => {
    const body = h("div", { class: "card-body" });
    body.append(h("p", {}, c.instruction));
    if (c.notes) body.append(h("p", { class: "muted" }, c.notes));
    body.append(
      h("p", { class: "muted small" }, "Source: ", h("a", { href: safeUrl(c.source.url), target: "_blank", rel: "noopener noreferrer" }, c.source.title), ` · checked ${c.last_checked}`),
    );
    const fb = h("div", { class: "feedback" }, h("span", {}, "Was this helpful?"));
    const vote = (helpful) => () => {
      if (voted.has(c.id)) return;
      voted.add(c.id);
      track("wiki", "feedback", { card_id: c.id, helpful, query: currentQuery });
      fb.replaceChildren(h("span", {}, "Thanks for your feedback!"));
    };
    fb.append(h("button", { type: "button", class: "btn small", onclick: vote("yes") }, "Yes"), h("button", { type: "button", class: "btn small", onclick: vote("no") }, "No"));
    body.append(fb);

    const el = h("details", { class: "card" }, h("summary", {}, h("strong", {}, c.item), h("span", { class: "tag" }, c.bin)), body);
    el.addEventListener("toggle", () => {
      if (el.open) track("wiki", "card_open", { card_id: c.id });
    });
    return el;
  };

  const render = (query) => {
    currentQuery = query.trim();
    const shown = currentQuery ? searchCards(cards, currentQuery) : cards;
    list.replaceChildren(...shown.map(card));
    if (!cards.length) status.textContent = "No items in the guide yet.";
    else if (!currentQuery) status.textContent = `${cards.length} items. Type to search.`;
    else if (!shown.length) status.textContent = `We could not find "${currentQuery}" in the guide.`;
    else status.textContent = `${shown.length} result${shown.length === 1 ? "" : "s"}.`;
  };

  const trackSearch = () => {
    const q = currentQuery;
    if (q.length < 2 || q === lastTracked) return;
    lastTracked = q;
    const n = searchCards(cards, q).length;
    track("wiki", "search", { query: q, results: n });
    if (n === 0) track("wiki", "search_no_results", { query: q });
  };

  input.addEventListener("input", () => {
    render(input.value);
    clearTimeout(timer);
    timer = setTimeout(trackSearch, 800);
  });
  const form = h("form", { role: "search", onsubmit: (e) => { e.preventDefault(); clearTimeout(timer); render(input.value); trackSearch(); } }, input);

  root.replaceChildren(form, status, list);
  render("");
}

// ---------- Air quality ----------
async function initAir() {
  const root = document.getElementById("air-root");
  root.replaceChildren(h("p", { class: "muted" }, "Loading the latest reading…"));
  const { state, data } = await loadAqi({ endpoint: CONFIG.AQI_ENDPOINT, storage: localStore() });
  const band = data ? aqiBand(data.aqi) : null;
  track("air", "data_shown", { state, band: band?.id });

  if (!data || !band) {
    root.replaceChildren(h("p", { class: "notice" }, "Live air-quality data is unavailable right now. Please try again later."));
    return;
  }

  const when = fmtDateTime.format(new Date(data.fetchedAt));
  const out = [
    h("div", { class: `aqi band-${band.id}` }, h("span", { class: "aqi-num" }, Math.round(data.aqi)), h("span", { class: "aqi-label" }, h("span", { class: "aqi-dot", "aria-hidden": "true" }), `AQI · ${band.label}`)),
    data.pm25 != null ? h("p", { class: "muted" }, `PM2.5: ${data.pm25} µg/m³`) : null,
    h("p", { class: "muted small" }, `Updated ${when} (Almaty time)${data.source ? ` · Source: ${data.source}` : ""}`),
  ];
  if (state === "stale") {
    out.push(h("p", { class: "notice" }, `Live data could not be loaded. Showing the last known reading from ${when}.`));
  }

  try {
    const advice = await fetchJson("data/aqi-advice.json");
    const tips = advice?.tips?.[band.id];
    if (Array.isArray(tips) && tips.length) {
      const d = h("details", { class: "card" }, h("summary", {}, h("strong", {}, "What should I do?")), h("div", { class: "card-body" }, h("ul", {}, tips.map((t) => h("li", {}, t))), advice.source ? h("p", { class: "muted small" }, "Source: ", h("a", { href: safeUrl(advice.source.url), target: "_blank", rel: "noopener noreferrer" }, advice.source.title)) : null));
      d.addEventListener("toggle", () => {
        if (d.open) track("air", "advice_open", { band: band.id });
      });
      out.push(d);
    }
  } catch {
    /* advice is optional; the reading is still shown */
  }
  root.replaceChildren(...out.filter(Boolean));
}

// ---------- Events ----------
async function initEvents() {
  const root = document.getElementById("events-root");
  let events;
  try {
    events = await fetchJson("data/events.json");
  } catch {
    root.replaceChildren(h("p", { class: "notice" }, "Events could not be loaded. Please refresh the page."));
    return;
  }
  const upcoming = upcomingEvents(events);
  if (!upcoming.length) {
    root.replaceChildren(h("p", { class: "muted" }, "No upcoming events are listed at the moment."));
    return;
  }
  const platformName = { telegram: "Telegram", instagram: "Instagram", website: "website" };
  root.replaceChildren(
    ...upcoming.map((e) =>
      h(
        "article",
        { class: "card event" },
        h("h3", {}, e.title),
        h("p", {}, formatWhen(e.date_start)),
        h("p", {}, e.location),
        h("p", { class: "muted small" }, `Organizer: ${e.organizer} · on ${platformName[e.platform] ?? e.platform}`),
        h("a", { class: "btn primary", href: safeUrl(e.source_url), target: "_blank", rel: "noopener noreferrer", onclick: () => track("events", "click_organizer", { event_id: e.id, platform: e.platform }) }, "Go to organizer"),
      ),
    ),
  );
}

// ---------- site-wide ----------
function initSurveyLink() {
  const slot = document.getElementById("survey-slot");
  if (!slot || !CONFIG.SURVEY_URL) return;
  slot.replaceChildren(h("a", { href: safeUrl(CONFIG.SURVEY_URL), target: "_blank", rel: "noopener noreferrer", onclick: () => track("site", "survey_click") }, "Take our 2-minute survey"));
}

function initSectionViews() {
  const seen = new Set();
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        const part = en.target.dataset.part;
        if (en.isIntersecting && !seen.has(part)) {
          seen.add(part);
          track(part, "section_view");
        }
      }
    },
    { threshold: 0.4 },
  );
  document.querySelectorAll("[data-part]").forEach((s) => io.observe(s));
}

track("site", "visit", { viewport: window.innerWidth < 700 ? "mobile" : "desktop" });
initSurveyLink();
initSectionViews();
initWiki();
initAir();
initEvents();
