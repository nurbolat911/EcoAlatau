import { CONFIG } from "./config.js";
import { createTracker, initGA } from "./tracker.js";
import { searchCards } from "./search.js";
import { upcomingEvents } from "./events.js";
import { aqiBand, loadAqi } from "./air.js";
import { LANGS, LANG_LABELS, formatDate, pick, resolveLang, t } from "./i18n.js";
import { answer as chatAnswer } from "./chat.js";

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

function formatWhen(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatDate(new Date(`${value}T12:00:00+05:00`), state.lang, { withTime: false });
  return formatDate(new Date(value), state.lang);
}

// ---------- theme ----------
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
const currentTheme = () => document.documentElement.dataset.theme || (darkQuery.matches ? "dark" : "light");

function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  safeSet("ea_theme", next);
  track("site", "theme_change", { to: next });
  renderControls();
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
  renderAll();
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
  const theme = h("button", { type: "button", class: "icon-btn", "aria-label": label, title: label, onclick: toggleTheme }, dark ? "☀" : "☾");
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
    wiki.input,
  );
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
    h("summary", {}, h("strong", {}, pick(c, "item", state.lang)), h("span", { class: "tag" }, pick(c, "bin", state.lang))),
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
function renderAir() {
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

  const when = formatWhen(data.fetchedAt);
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
      { class: `aqi band-${band.id}` },
      h("span", { class: "aqi-num" }, Math.round(data.aqi)),
      h("span", { class: "aqi-label" }, h("span", { class: "aqi-dot", "aria-hidden": "true" }), `AQI · ${tr(`band_${band.id}`)}`),
    ),
    data.pm25 != null ? h("p", { class: "muted" }, tr("pm25", { v: data.pm25 })) : null,
    updated,
    airState === "stale" ? h("p", { class: "notice" }, tr("air_stale", { time: when })) : null,
  ];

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
    loadAqi({ endpoint: CONFIG.AQI_ENDPOINT, storage: store }),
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
        h("p", {}, formatWhen(e.date_start)),
        h("p", {}, pick(e, "location", state.lang)),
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
// Rule-based (see chat.js): answers only from the guide. Messages are stored as data and re-rendered,
// so switching language translates the whole conversation.
const chat = { open: false, messages: [], rated: new Set(), seq: 0 };

function setupChat() {
  chat.fab = h("button", { type: "button", class: "chat-fab", "aria-haspopup": "dialog", onclick: () => toggleChat(true) });
  chat.title = h("strong", { id: "chat-title" });
  chat.closeBtn = h("button", { type: "button", class: "icon-btn", onclick: () => toggleChat(false) }, "×");
  chat.log = h("div", { class: "chat-log", "aria-live": "polite" });
  chat.chips = h("div", { class: "chat-chips" });
  chat.input = h("input", { type: "text", autocomplete: "off", maxlength: "200", id: "chat-q" });
  chat.send = h("button", { type: "submit", class: "btn primary small" });
  const form = h(
    "form",
    {
      class: "chat-form",
      onsubmit: (e) => {
        e.preventDefault();
        ask(chat.input.value, "typed");
      },
    },
    chat.input,
    chat.send,
  );
  chat.note = h("p", { class: "muted small chat-note" });
  chat.panel = h(
    "div",
    { class: "chat-panel", role: "dialog", "aria-labelledby": "chat-title", hidden: true },
    h("div", { class: "chat-head" }, chat.title, chat.closeBtn),
    chat.log,
    chat.chips,
    form,
    chat.note,
  );
  document.body.append(chat.fab, chat.panel);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && chat.open) toggleChat(false);
  });
}

function toggleChat(open) {
  chat.open = open;
  chat.panel.hidden = !open;
  chat.fab.hidden = open;
  if (open) {
    track("chat", "open");
    if (!chat.messages.length) chat.messages.push({ id: ++chat.seq, from: "bot", kind: "help", cardIds: [] });
    renderChat();
    chat.input.focus();
  } else {
    chat.fab.focus();
  }
}

function ask(text, via) {
  const q = String(text ?? "").trim().slice(0, 200);
  if (!q) return;
  const res = chatAnswer(state.cards ?? [], q);
  chat.messages.push({ id: ++chat.seq, from: "user", text: q }, { id: ++chat.seq, from: "bot", kind: res.kind, cardIds: res.cards.map((c) => c.id) });
  track("chat", "question", { query: q, answer: res.kind, card_id: res.cards[0]?.id, via });
  chat.input.value = "";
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

function relatedChips(cards) {
  return h(
    "div",
    { class: "chat-chips inline" },
    cards.map((c) => h("button", { type: "button", class: "chip", onclick: () => ask(pick(c, "item", state.lang), "related") }, pick(c, "item", state.lang))),
  );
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
    h("button", { type: "button", class: "btn small", "aria-label": tr("yes"), onclick: rate("yes") }, "👍"),
    h("button", { type: "button", class: "btn small", "aria-label": tr("no"), onclick: rate("no") }, "👎"),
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
    );
    if (cards.length > 1) out.push(h("p", { class: "muted small" }, tr("chat_also")), relatedChips(cards.slice(1)));
    out.push(feedbackRow(m, c));
  } else if (m.kind === "multiple" && cards.length) {
    out.push(h("p", {}, tr("chat_multiple")), relatedChips(cards), feedbackRow(m, null));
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
  } else if (m.kind === "help") {
    out.push(h("p", {}, tr("chat_hello")));
  } else {
    out.push(h("p", {}, tr("chat_not_found")));
  }
  return h("div", { class: "msg bot" }, out);
}

function renderChat() {
  if (!chat.fab) return;
  chat.fab.textContent = tr("chat_fab");
  chat.title.textContent = tr("chat_title");
  chat.closeBtn.setAttribute("aria-label", tr("chat_close"));
  chat.input.placeholder = tr("chat_placeholder");
  chat.input.setAttribute("aria-label", tr("chat_placeholder"));
  chat.send.textContent = tr("chat_send");
  chat.note.textContent = tr("chat_note");
  chat.chips.replaceChildren(
    ...["chip_1", "chip_2", "chip_3", "chip_4"].map((k) => h("button", { type: "button", class: "chip", onclick: () => ask(tr(k), "chip") }, tr(k))),
  );
  chat.log.replaceChildren(...chat.messages.map((m) => (m.from === "user" ? h("div", { class: "msg user" }, m.text) : botBubble(m))));
  chat.log.scrollTop = chat.log.scrollHeight;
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
loadWiki();
loadAir();
loadEvents();
