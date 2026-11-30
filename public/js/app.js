import { CONFIG } from "./config.js";
import { createTracker, initGA } from "./tracker.js";
import { searchCards } from "./search.js";
import { upcomingEvents } from "./events.js";
import { aqiBand, loadAqi, OPEN_METEO_FALLBACK } from "./air.js";
import { LANGS, LANG_LABELS, formatDate, pick, resolveLang, t } from "./i18n.js";
import { icon } from "./icons.js";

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
const store = localStore();
const safeGet = (k) => {
  try {
    return store?.getItem(k) ?? null;
  } catch {
    return null;
  }
};
const safeSet = (k, v) => {
  try {
    store?.setItem(k, v);
  } catch {
    /* per-viewer convenience only */
  }
};

// ---------- state ----------
const state = {
  lang: resolveLang({ urlParam: new URLSearchParams(location.search).get("lang"), saved: safeGet("ea_lang") }),
  cards: null,
  cardsError: false,
  events: null,
  eventsError: false,
  air: null,
  advice: null,
  query: "",
};

initGA();
const track = createTracker({ context: () => ({ lang: state.lang }) });
const tr = (key, vars) => t(state.lang, key, vars);

// ---------- motion helpers ----------
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

// Language and theme switches crossfade the page instead of jumping.
function withTransition(update) {
  if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(update);
  else update();
}

// Numbers settle into place once (the AQI reading); later renders show the final value.
function countUp(el, to, ms = 1100) {
  if (reducedMotion.matches) {
    el.textContent = String(to);
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / ms);
    el.textContent = String(Math.round(to * (1 - Math.pow(2, -10 * p))));
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = String(to);
  };
  requestAnimationFrame(step);
}

function formatWhen(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(new Date(`${value}T12:00:00+05:00`), state.lang, { withTime: false });
  return formatDate(new Date(value), state.lang);
}

// ---------- theme ----------
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
const currentTheme = () => document.documentElement.dataset.theme || (darkQuery.matches ? "dark" : "light");

function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  withTransition(() => {
    document.documentElement.dataset.theme = next;
    renderControls();
  });
  safeSet("ea_theme", next);
  track("site", "theme_change", { to: next });
}
darkQuery.addEventListener?.("change", () => renderControls());

// ---------- language ----------
function setLang(lang) {
  if (!LANGS.includes(lang) || lang === state.lang) return;
  state.lang = lang;
  safeSet("ea_lang", lang);
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  track("site", "language_change", { to: lang });
  withTransition(renderAll);
}

function renderControls() {
  const root = document.getElementById("controls");
  const langs = h(
    "div",
    { class: "seg", role: "group", "aria-label": tr("lang_label") },
    LANGS.map((l) =>
      h("button", { type: "button", class: "seg-btn", lang: l, "aria-pressed": String(l === state.lang), onclick: () => setLang(l) }, LANG_LABELS[l]),
    ),
  );
  const dark = currentTheme() === "dark";
  const label = tr(dark ? "theme_light" : "theme_dark");
  const theme = h("button", { type: "button", class: "icon-btn on-photo", "aria-label": label, title: label, onclick: toggleTheme }, icon(dark ? "sun" : "moon"));
  root.replaceChildren(langs, theme);
}

function applyStatic() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = tr(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", tr(el.dataset.i18nAria));
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    el.setAttribute("alt", tr(el.dataset.i18nAlt));
  });
}

// ---------- Eco-Wiki ----------
const wiki = { voted: new Set(), lastTracked: "", timer: 0 };

function setupWiki() {
  wiki.root = document.getElementById("wiki-root");
  wiki.input = h("input", { id: "wiki-q", type: "search", autocomplete: "off" });
  wiki.status = h("p", { class: "muted", "aria-live": "polite" });
  wiki.list = h("div", { class: "cards" });
  wiki.input.addEventListener("input", () => {
    state.query = wiki.input.value.trim();
    renderWikiList();
    clearTimeout(wiki.timer);
    wiki.timer = setTimeout(trackSearch, 800);
  });
  wiki.form = h(
    "form",
    {
      role: "search",
      onsubmit: (e) => {
        e.preventDefault();
        clearTimeout(wiki.timer);
        state.query = wiki.input.value.trim();
        renderWikiList();
        trackSearch();
      },
    },
    h("div", { class: "search" }, icon("search"), wiki.input),
  );
}

// Tag colour by kind of destination, read from the English label (cards keep one source of truth).
function binKind(bin = "") {
  if (/^recycling/i.test(bin)) return "recycle";
  if (/^hazardous/i.test(bin)) return "hazard";
  if (/^general/i.test(bin)) return "general";
  return "special";
}

function trackSearch() {
  const q = state.query;
  if (!state.cards || q.length < 2 || q === wiki.lastTracked) return;
  wiki.lastTracked = q;
  const n = searchCards(state.cards, q).length;
  track("wiki", "search", { query: q, results: n });
  if (n === 0) track("wiki", "search_no_results", { query: q });
}

function wikiCard(c) {
  const body = h("div", { class: "card-body" });
  body.append(h("p", {}, pick(c, "instruction", state.lang)));
  const notes = pick(c, "notes", state.lang);
  if (notes) body.append(h("p", { class: "muted" }, notes));
  body.append(
    h(
      "p",
      { class: "muted small" },
      `${tr("source")}: `,
      h("a", { href: safeUrl(c.source.url), target: "_blank", rel: "noopener noreferrer" }, c.source.title),
      ` · ${tr("checked", { date: c.last_checked })}`,
    ),
  );

  const fb = h("div", { class: "feedback" });
  if (wiki.voted.has(c.id)) {
    fb.append(h("span", {}, tr("thanks")));
  } else {
    const vote = (helpful) => () => {
      if (wiki.voted.has(c.id)) return;
      wiki.voted.add(c.id);
      track("wiki", "feedback", { card_id: c.id, helpful, query: state.query });
      fb.replaceChildren(h("span", {}, tr("thanks")));
    };
    fb.append(
      h("span", {}, tr("helpful_q")),
      h("button", { type: "button", class: "btn small", onclick: vote("yes") }, tr("yes")),
      h("button", { type: "button", class: "btn small", onclick: vote("no") }, tr("no")),
    );
  }
  body.append(fb);

  const el = h(
    "details",
    { class: "card", "data-id": c.id },
    h("summary", {}, h("strong", {}, pick(c, "item", state.lang)), h("span", { class: "tag", "data-kind": binKind(c.bin) }, pick(c, "bin", state.lang))),
    body,
  );
  el.addEventListener("toggle", () => {
    if (el.open) track("wiki", "card_open", { card_id: c.id, from: wiki.openSource ?? "wiki" });
    wiki.openSource = null;
  });
  return el;
}

function renderWikiList() {
  const cards = state.cards ?? [];
  const q = state.query;
  const shown = q ? searchCards(cards, q) : cards;
  wiki.list.replaceChildren(...shown.map(wikiCard));
  wiki.status.textContent = !cards.length
    ? tr("wiki_empty")
    : !q
      ? tr("wiki_count", { n: cards.length })
      : !shown.length
        ? tr("wiki_not_found", { q })
        : tr("wiki_results", { n: shown.length });
}

function renderWiki() {
  if (state.cardsError) {
    wiki.root.replaceChildren(h("p", { class: "notice" }, tr("wiki_load_error")));
    return;
  }
  if (!state.cards) {
    wiki.root.replaceChildren(h("p", { class: "muted" }, tr("loading")));
    return;
  }
  wiki.input.placeholder = tr("search_placeholder");
  wiki.input.setAttribute("aria-label", tr("search_label"));
  if (!wiki.form.isConnected) wiki.root.replaceChildren(wiki.form, wiki.status, wiki.list);
  renderWikiList();
}

async function loadWiki() {
  try {
    state.cards = await fetchJson("data/wiki.json");
  } catch {
    state.cardsError = true;
  }
  renderWiki();
}

// ---------- Air quality ----------
// The focal moment: on load the hero photo hazes over in proportion to today's AQI (the Alatau
// disappearing into smog), while the number and the scale marker settle to the live reading.
const BAND_IDS = ["good", "moderate", "usg", "unhealthy", "very_unhealthy", "hazardous"];
const AQI_BOUNDS = [0, 50, 100, 150, 200, 300, 500];

function scalePos(aqi) {
  for (let i = 0; i < 6; i++) {
    const lo = AQI_BOUNDS[i];
    const hi = AQI_BOUNDS[i + 1];
    if (aqi <= hi) return Math.max(0, (i + (aqi - lo) / (hi - lo)) / 6);
  }
  return 1;
}
const hazeFor = (aqi) => Math.min(0.85, Math.max(0, (aqi - 20) / 230));
const afterPaint = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));

function renderHeroAqi() {
  const hero = document.getElementById("top");
  const pill = document.getElementById("aqi-pill");
  const note = document.getElementById("hero-note");
  const data = state.air?.data;
  const band = data ? aqiBand(data.aqi) : null;
  if (!data || !band) {
    pill.hidden = true;
    note.hidden = true;
    hero.style.setProperty("--haze", "0");
    return;
  }
  const aqi = Math.round(data.aqi);
  const first = !state.heroShown;
  state.heroShown = true;
  const num = h("span", { class: "num" }, first ? "0" : String(aqi));
  pill.replaceChildren(
    h("span", { class: `aqi-dot band-${band.id}`, "aria-hidden": "true" }),
    h("span", { class: "reading" }, h("small", {}, "AQI"), num),
    h("span", { class: "band-text" }, tr(`band_${band.id}`)),
    icon("arrow", { size: 18 }),
  );
  pill.setAttribute("aria-label", `AQI ${aqi}, ${tr(`band_${band.id}`)}. ${tr("chat_show_air")}`);
  pill.hidden = false;
  note.textContent = tr("hero_note");
  note.hidden = false;
  if (first) {
    countUp(num, aqi);
    afterPaint(() => hero.style.setProperty("--haze", String(hazeFor(aqi))));
  } else {
    hero.style.setProperty("--haze", String(hazeFor(aqi)));
  }
}

function renderAir() {
  renderHeroAqi();
  const root = document.getElementById("air-root");
  if (!state.air) {
    root.replaceChildren(h("p", { class: "muted" }, tr("air_loading")));
    return;
  }
  const { state: airState, data } = state.air;
  const band = data ? aqiBand(data.aqi) : null;
  if (!data || !band) {
    root.replaceChildren(h("p", { class: "notice" }, tr("air_unavailable")));
    return;
  }

  const aqi = Math.round(data.aqi);
  const first = !state.airShown;
  state.airShown = true;
  const when = formatWhen(data.fetchedAt);
  const num = h("span", { class: "aqi-num" }, first ? "0" : String(aqi));
  const scale = h(
    "div",
    { class: "aqi-scale", "aria-hidden": "true", style: `--pos:${first ? 0 : scalePos(aqi)}` },
    BAND_IDS.map((id) => h("span", { style: `background: var(--band-${id})` })),
    h("div", { class: "track" }, h("span", { class: "marker" })),
  );
  const updated = h(
    "p",
    { class: "muted small" },
    tr("air_updated", { time: when }),
    data.source ? ` · ${tr("source")}: ` : null,
    data.source ? (data.sourceUrl ? h("a", { href: safeUrl(data.sourceUrl), target: "_blank", rel: "noopener noreferrer" }, data.source) : data.source) : null,
  );
  const out = [
    h(
      "div",
      { class: `card aqi-card band-${band.id}` },
      h(
        "div",
        { class: "aqi-head" },
        num,
        h("div", { class: "aqi-meta" }, h("span", { class: "aqi-label" }, "AQI"), h("span", { class: "band-badge" }, h("span", { class: "aqi-dot", "aria-hidden": "true" }), tr(`band_${band.id}`))),
      ),
      scale,
      h("div", {}, data.pm25 != null ? h("p", { class: "muted" }, tr("pm25", { v: data.pm25 })) : null, updated),
      airState === "stale" ? h("p", { class: "notice" }, tr("air_stale", { time: when })) : null,
    ),
  ];
  if (first) {
    countUp(num, aqi);
    afterPaint(() => scale.style.setProperty("--pos", String(scalePos(aqi))));
  }

  const advice = state.advice;
  const tips = advice?.i18n?.[state.lang]?.tips?.[band.id] ?? advice?.tips?.[band.id];
  if (Array.isArray(tips) && tips.length) {
    const d = h(
      "details",
      { class: "card" },
      h("summary", {}, h("strong", {}, tr("advice_q"))),
      h(
        "div",
        { class: "card-body" },
        h("ul", {}, tips.map((tip) => h("li", {}, tip))),
        advice.source
          ? h(
              "p",
              { class: "muted small" },
              `${tr("source")}: `,
              [advice.source, ...(advice.extra_sources ?? [])].flatMap((s, i) => [
                i ? "; " : null,
                h("a", { href: safeUrl(s.url), target: "_blank", rel: "noopener noreferrer" }, s.title),
              ]),
            )
          : null,
      ),
    );
    d.addEventListener("toggle", () => {
      if (d.open) track("air", "advice_open", { band: band.id });
    });
    out.push(d);
  }
  root.replaceChildren(...out.filter(Boolean));
}

async function loadAir() {
  const [air, advice] = await Promise.all([
    loadAqi({ endpoint: CONFIG.AQI_ENDPOINT, fallback: OPEN_METEO_FALLBACK, storage: store }),
    fetchJson("data/aqi-advice.json").catch(() => null),
  ]);
  state.air = air;
  state.advice = advice;
  const band = air.data ? aqiBand(air.data.aqi) : null;
  track("air", "data_shown", { state: air.state, band: band?.id });
  renderAir();
}

// ---------- Events ----------
function renderEvents() {
  const root = document.getElementById("events-root");
  if (state.eventsError) {
    root.replaceChildren(h("p", { class: "notice" }, tr("events_error")));
    return;
  }
  if (!state.events) {
    root.replaceChildren(h("p", { class: "muted" }, tr("loading")));
    return;
  }
  const upcoming = upcomingEvents(state.events);
  if (!upcoming.length) {
    root.replaceChildren(h("p", { class: "muted" }, tr("events_empty")));
    return;
  }
  root.replaceChildren(
    ...upcoming.map((e) =>
      h(
        "article",
        { class: "card event" },
        h("h3", {}, pick(e, "title", state.lang)),
        h("p", { class: "meta" }, icon("calendar", { size: 18 }), formatWhen(e.date_start)),
        h("p", { class: "meta" }, icon("pin", { size: 18 }), pick(e, "location", state.lang)),
        h("p", { class: "muted small" }, tr("organizer_line", { org: e.organizer, platform: tr(`platform_${e.platform}`) })),
        h(
          "a",
          {
            class: "btn primary",
            href: safeUrl(e.source_url),
            target: "_blank",
            rel: "noopener noreferrer",
            onclick: () => track("events", "click_organizer", { event_id: e.id, platform: e.platform }),
          },
          tr("go_organizer"),
          icon("arrow", { size: 18 }),
        ),
      ),
    ),
  );
}

async function loadEvents() {
  try {
    state.events = await fetchJson("data/events.json");
  } catch {
    state.eventsError = true;
  }
  renderEvents();
}

// ---------- Chat assistant ----------
// Answers a fixed list of ready questions (public/data/chat-questions.json). No AI, no free text.
// Messages are stored as data and re-rendered, so switching language translates the whole conversation.
const chat = { open: false, messages: [], rated: new Set(), seq: 0, questions: [] };

function setupChat() {
  chat.fab = h("button", { type: "button", class: "chat-fab", "aria-haspopup": "dialog", hidden: true, onclick: () => toggleChat(true) });
  chat.title = h("strong", { id: "chat-title" });
  chat.closeBtn = h("button", { type: "button", class: "icon-btn", onclick: () => toggleChat(false) }, icon("close"));
  chat.log = h("div", { class: "chat-log", "aria-live": "polite" });
  chat.chips = h("div", { class: "chat-questions" });
  chat.note = h("p", { class: "muted small chat-note" });
  chat.panel = h(
    "div",
    { class: "chat-panel", role: "dialog", "aria-labelledby": "chat-title", hidden: true },
    h("div", { class: "chat-head" }, chat.title, chat.closeBtn),
    chat.log,
    chat.chips,
    chat.note,
  );
  document.body.append(chat.fab, chat.panel);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && chat.open) toggleChat(false);
  });
}

async function loadChat() {
  try {
    chat.questions = await fetchJson("data/chat-questions.json");
    chat.fab.hidden = !chat.questions.length;
  } catch {
    chat.fab.hidden = true; // no questions, no chat button
  }
  renderChat();
}

// The panel grows out of the button's corner and shrinks back faster than it opened.
function toggleChat(open) {
  if (open === chat.open) return;
  chat.open = open;
  chat.anim?.cancel();
  const motion = !reducedMotion.matches;
  if (open) {
    chat.fab.hidden = true;
    chat.panel.hidden = false;
    track("chat", "open");
    if (!chat.messages.length) chat.messages.push({ id: ++chat.seq, from: "bot", kind: "help", cardIds: [] });
    renderChat();
    chat.chips.querySelector("button")?.focus();
    if (motion) {
      chat.anim = chat.panel.animate([{ opacity: 0, transform: "translateY(16px) scale(0.94)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: EASE_OUT });
    }
  } else {
    const done = () => {
      chat.panel.hidden = true;
      chat.fab.classList.add("seen"); // the entrance animation plays once per visit
      chat.fab.hidden = !chat.questions.length;
      chat.fab.focus();
    };
    if (motion) {
      chat.anim = chat.panel.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(10px) scale(0.97)" }], { duration: 160, easing: "ease-in" });
      chat.anim.onfinish = done;
    } else {
      done();
    }
  }
}

function ask(question) {
  const [kind, cardId] = question.answer.split(":");
  const bot = { id: ++chat.seq, from: "bot", kind: kind === "card" ? "found" : kind, cardIds: cardId ? [cardId] : [] };
  chat.messages.push({ id: ++chat.seq, from: "user", qid: question.id }, bot);
  track("chat", "question", { question_id: question.id, answer: question.answer });
  renderChat();
}

function openWikiCard(id) {
  toggleChat(false);
  state.query = "";
  wiki.input.value = "";
  renderWikiList();
  const el = wiki.list.querySelector(`[data-id="${CSS.escape(id)}"]`);
  if (!el) return;
  wiki.openSource = "chat";
  el.open = true;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function jumpTo(sectionId) {
  toggleChat(false);
  document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function chatSource(c) {
  return h("p", { class: "muted small" }, `${tr("source")}: `, h("a", { href: safeUrl(c.source.url), target: "_blank", rel: "noopener noreferrer" }, c.source.title));
}

function feedbackRow(m, card) {
  if (chat.rated.has(m.id)) return h("p", { class: "muted small" }, tr("thanks"));
  const rate = (helpful) => () => {
    chat.rated.add(m.id);
    track("chat", "feedback", { helpful, answer: m.kind, card_id: card?.id });
    renderChat();
  };
  return h(
    "div",
    { class: "feedback" },
    h("span", { class: "small" }, tr("chat_helpful")),
    h("button", { type: "button", class: "btn small", "aria-label": tr("yes"), title: tr("yes"), onclick: rate("yes") }, icon("thumbUp", { size: 18 })),
    h("button", { type: "button", class: "btn small", "aria-label": tr("no"), title: tr("no"), onclick: rate("no") }, icon("thumbDown", { size: 18 })),
  );
}

function botBubble(m) {
  const cards = m.cardIds.map((id) => (state.cards ?? []).find((c) => c.id === id)).filter(Boolean);
  const out = [];
  if (m.kind === "found" && cards.length) {
    const c = cards[0];
    out.push(
      h("p", {}, h("strong", {}, pick(c, "item", state.lang)), ` · ${pick(c, "bin", state.lang)}`),
      h("p", {}, pick(c, "instruction", state.lang)),
      chatSource(c),
      h("button", { type: "button", class: "btn small", onclick: () => { track("chat", "open_card", { card_id: c.id }); openWikiCard(c.id); } }, tr("chat_open_card")),
      feedbackRow(m, c),
    );
  } else if (m.kind === "air") {
    const data = state.air?.data;
    const band = data ? aqiBand(data.aqi) : null;
    if (data && band) {
      out.push(h("p", {}, tr("chat_air", { aqi: Math.round(data.aqi), band: tr(`band_${band.id}`) })));
      if (state.air.state === "stale") out.push(h("p", { class: "muted small" }, tr("chat_air_stale")));
    } else {
      out.push(h("p", {}, tr("air_unavailable")));
    }
    out.push(h("button", { type: "button", class: "btn small", onclick: () => jumpTo("air") }, tr("chat_show_air")));
  } else if (m.kind === "events") {
    const n = upcomingEvents(state.events ?? []).length;
    out.push(h("p", {}, n ? tr("chat_events", { n }) : tr("chat_events_none")));
    if (n) out.push(h("button", { type: "button", class: "btn small", onclick: () => jumpTo("events") }, tr("chat_show_events")));
  } else {
    out.push(h("p", {}, tr("chat_hello")));
  }
  return h("div", { class: "msg bot" }, out);
}

const questionText = (q) => q.q?.[state.lang] || q.q?.en || q.id;

function renderChat() {
  if (!chat.fab) return;
  chat.fab.replaceChildren(icon("chat"), h("span", {}, tr("chat_fab")));
  chat.title.textContent = tr("chat_title");
  chat.closeBtn.setAttribute("aria-label", tr("chat_close"));
  chat.note.textContent = tr("chat_note");
  chat.chips.replaceChildren(...chat.questions.map((q) => h("button", { type: "button", class: "chip", onclick: () => ask(q) }, questionText(q))));
  const before = chat.renderedCount ?? 0;
  chat.log.replaceChildren(
    ...chat.messages.map((m) => {
      if (m.from === "bot") return botBubble(m);
      const q = chat.questions.find((x) => x.id === m.qid);
      return h("div", { class: "msg user" }, q ? questionText(q) : "");
    }),
  );
  // Only messages that are new since the last render arrive with motion (question, then answer).
  if (!reducedMotion.matches && chat.messages.length > before) {
    [...chat.log.children].slice(before).forEach((el, i) =>
      el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 280, delay: i * 110, easing: EASE_OUT, fill: "backwards" }),
    );
  }
  // Bring the newest question to the top of the log so its answer reads from the start.
  const firstNew = chat.messages.length > before ? chat.log.children[before] : null;
  chat.log.scrollTop = firstNew ? firstNew.offsetTop - chat.log.offsetTop - 4 : chat.log.scrollHeight;
  chat.renderedCount = chat.messages.length;
}

// ---------- site-wide ----------
function renderSurvey() {
  const slot = document.getElementById("survey-slot");
  if (!slot || !CONFIG.SURVEY_URL) return;
  slot.replaceChildren(
    h("a", { href: safeUrl(CONFIG.SURVEY_URL), target: "_blank", rel: "noopener noreferrer", onclick: () => track("site", "survey_click") }, tr("survey")),
  );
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

function renderAll() {
  applyStatic();
  renderControls();
  renderWiki();
  renderAir();
  renderEvents();
  renderSurvey();
  renderChat();
}

setupWiki();
setupChat();
renderAll();
track("site", "visit", { viewport: window.innerWidth < 700 ? "mobile" : "desktop", theme: currentTheme() });
initSectionViews();
document.getElementById("aqi-pill").addEventListener("click", () => track("air", "hero_pill_click"));
loadWiki();
loadAir();
loadEvents();
loadChat();
