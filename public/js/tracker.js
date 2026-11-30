// Every user action we want to measure goes through track(part, event, params).
// Each record is sent to Google Analytics (if configured) and to a Google Sheet (if configured).
import { CONFIG } from "./config.js";

const SESSION_KEY = "ea_sid";

function safeStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function newId() {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// Anonymous random id per browser, so we can count unique visitors without accounts.
export function getSessionId(storage = safeStorage()) {
  try {
    let id = storage?.getItem(SESSION_KEY);
    if (!id) {
      id = newId();
      storage?.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return newId();
  }
}

export function sanitize(params = {}) {
  const out = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    out[k] = typeof v === "string" ? v.slice(0, 200) : v;
  }
  return out;
}

// params live inside `data` so they can never overwrite ts / sid / part / event.
export function buildRecord(part, event, params, now = new Date(), sid = getSessionId()) {
  return { ts: now.toISOString(), sid, part, event, data: JSON.stringify(sanitize(params)) };
}

function defaultSend(rec, config) {
  const hasGA = Boolean(config.GA_MEASUREMENT_ID);
  const hasSheet = Boolean(config.SHEET_ENDPOINT);

  if (hasGA && typeof globalThis.gtag === "function") {
    try {
      const gaParams = { part: rec.part };
      for (const [k, v] of Object.entries(JSON.parse(rec.data))) {
        gaParams[k] = typeof v === "string" ? v.slice(0, 100) : v; // GA4 caps values at 100 chars
      }
      globalThis.gtag("event", `${rec.part}_${rec.event}`, gaParams);
    } catch {
      /* tracking must never break the page */
    }
  }

  if (hasSheet) {
    try {
      const body = JSON.stringify(rec);
      const nav = globalThis.navigator;
      // sendBeacon sends text/plain (no CORS preflight) and survives page navigation.
      if (nav && typeof nav.sendBeacon === "function") {
        nav.sendBeacon(config.SHEET_ENDPOINT, body);
      } else {
        fetch(config.SHEET_ENDPOINT, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain" },
          body,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      /* ignore */
    }
  }

  if (!hasGA && !hasSheet) console.debug("[track]", rec);
}

// `context` adds fields to every record (e.g. the current UI language).
export function createTracker({ config = CONFIG, send = defaultSend, context = () => ({}) } = {}) {
  return function track(part, event, params = {}) {
    let ctx = {};
    try {
      ctx = context() ?? {};
    } catch {
      /* ignore */
    }
    const rec = buildRecord(part, event, { ...ctx, ...params });
    try {
      send(rec, config);
    } catch {
      /* never throw from tracking */
    }
    return rec;
  };
}

// Loads gtag.js only when a measurement id is configured.
export function initGA(config = CONFIG) {
  if (!config.GA_MEASUREMENT_ID || typeof document === "undefined") return;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.GA_MEASUREMENT_ID)}`;
  document.head.appendChild(s);
  globalThis.dataLayer = globalThis.dataLayer || [];
  globalThis.gtag = function gtag() {
    globalThis.dataLayer.push(arguments);
  };
  globalThis.gtag("js", new Date());
  globalThis.gtag("config", config.GA_MEASUREMENT_ID);
}
