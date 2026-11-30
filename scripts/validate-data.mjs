// Data gate for the MVP. `npm run validate` checks structure; `npm run validate:release`
// additionally enforces the Assignment 4 requirements (counts, real upcoming events, config set).
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { parseEventDate, upcomingEvents } from "../public/js/events.js";
import { AQI_BANDS } from "../public/js/air.js";
import { CONFIG } from "../public/js/config.js";

const isHttpUrl = (u) => {
  try {
    return ["http:", "https:"].includes(new URL(u).protocol);
  } catch {
    return false;
  }
};
const isDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const nonEmpty = (s) => typeof s === "string" && s.trim().length > 0;
const TRANSLATION_LANGS = ["ru", "kk"];
const isTipList = (v) => Array.isArray(v) && v.length >= 1 && v.length <= 3 && v.every(nonEmpty);

// Optional translations: { i18n: { ru: { field: "..." }, kk: { ... } } }
function validateI18n(obj, where, fields, arrayFields = []) {
  if (obj?.i18n === undefined) return [];
  if (typeof obj.i18n !== "object" || obj.i18n === null || Array.isArray(obj.i18n)) return [`${where}: i18n must be an object`];
  const errors = [];
  for (const [lang, tr] of Object.entries(obj.i18n)) {
    if (!TRANSLATION_LANGS.includes(lang)) {
      errors.push(`${where}: i18n language "${lang}" must be ru or kk`);
      continue;
    }
    for (const [f, v] of Object.entries(tr ?? {})) {
      if (arrayFields.includes(f)) {
        if (!(Array.isArray(v) && v.every(nonEmpty))) errors.push(`${where}: i18n.${lang}.${f} must be an array of non-empty strings`);
      } else if (fields.includes(f)) {
        if (!nonEmpty(v)) errors.push(`${where}: i18n.${lang}.${f} must be non-empty`);
      } else {
        errors.push(`${where}: i18n.${lang}.${f} is not a translatable field`);
      }
    }
  }
  return errors;
}

export function validateWiki(cards, { release = false } = {}) {
  const errors = [];
  if (!Array.isArray(cards)) return ["wiki.json must be an array"];
  const ids = new Set();
  cards.forEach((c, i) => {
    const where = `wiki[${i}]${c?.id ? ` (${c.id})` : ""}`;
    if (!nonEmpty(c?.id) || !/^[a-z0-9-]+$/.test(c.id)) errors.push(`${where}: id must be kebab-case`);
    else if (ids.has(c.id)) errors.push(`${where}: duplicate id`);
    else ids.add(c.id);
    for (const f of ["item", "bin", "instruction"]) {
      if (!nonEmpty(c?.[f])) errors.push(`${where}: missing ${f}`);
    }
    if (c?.aliases !== undefined && !(Array.isArray(c.aliases) && c.aliases.every(nonEmpty))) {
      errors.push(`${where}: aliases must be an array of non-empty strings`);
    }
    if (!nonEmpty(c?.source?.title) || !isHttpUrl(c?.source?.url)) {
      errors.push(`${where}: needs source.title and an http(s) source.url`);
    }
    if (!isDate(c?.last_checked)) errors.push(`${where}: last_checked must be YYYY-MM-DD`);
    errors.push(...validateI18n(c, where, ["item", "bin", "instruction", "notes"], ["aliases"]));
    if (release) {
      for (const lang of TRANSLATION_LANGS) {
        for (const f of ["item", "bin", "instruction"]) {
          if (!nonEmpty(c?.i18n?.[lang]?.[f])) errors.push(`${where}: release needs i18n.${lang}.${f}`);
        }
      }
    }
  });
  if (release && (cards.length < 15 || cards.length > 25)) {
    errors.push(`wiki: release needs 15-25 cards, found ${cards.length}`);
  }
  return errors;
}

export function validateEvents(events, { release = false, now = new Date() } = {}) {
  const errors = [];
  if (!Array.isArray(events)) return ["events.json must be an array"];
  const ids = new Set();
  events.forEach((e, i) => {
    const where = `events[${i}]${e?.id ? ` (${e.id})` : ""}`;
    if (!nonEmpty(e?.id) || !/^[a-z0-9-]+$/.test(e.id)) errors.push(`${where}: id must be kebab-case`);
    else if (ids.has(e.id)) errors.push(`${where}: duplicate id`);
    else ids.add(e.id);
    for (const f of ["title", "location", "organizer"]) {
      if (!nonEmpty(e?.[f])) errors.push(`${where}: missing ${f}`);
    }
    if (!parseEventDate(e?.date_start)) errors.push(`${where}: date_start must be YYYY-MM-DD or ISO with offset`);
    if (e?.date_end !== undefined && !parseEventDate(e.date_end)) errors.push(`${where}: invalid date_end`);
    if (!["telegram", "instagram", "website"].includes(e?.platform)) {
      errors.push(`${where}: platform must be telegram, instagram or website`);
    }
    if (!isHttpUrl(e?.source_url)) errors.push(`${where}: source_url must be an http(s) link to the original announcement`);
    if (!isDate(e?.verified_on)) errors.push(`${where}: verified_on must be YYYY-MM-DD (a human checked the source)`);
    errors.push(...validateI18n(e, where, ["title", "location"]));
  });
  if (release) {
    const upcoming = upcomingEvents(events, now);
    if (upcoming.length !== events.length) {
      errors.push(`events: ${events.length - upcoming.length} past event(s) must be removed before release`);
    }
    if (upcoming.length < 6 || upcoming.length > 10) {
      errors.push(`events: release needs 6-10 upcoming events, found ${upcoming.length}`);
    }
  }
  return errors;
}

export function validateAdvice(advice, { release = false } = {}) {
  const errors = [];
  if (advice === null) return release ? ["aqi-advice.json is missing"] : [];
  if (!nonEmpty(advice?.source?.title) || !isHttpUrl(advice?.source?.url)) {
    errors.push("advice: needs source.title and an http(s) source.url");
  }
  if (advice?.extra_sources !== undefined) {
    const ok = Array.isArray(advice.extra_sources) && advice.extra_sources.every((s) => nonEmpty(s?.title) && isHttpUrl(s?.url));
    if (!ok) errors.push("advice: extra_sources must be a list of { title, http(s) url }");
  }
  for (const band of AQI_BANDS) {
    const tips = advice?.tips?.[band.id];
    if (tips === undefined) {
      if (release) errors.push(`advice: missing tips for "${band.id}"`);
    } else if (!isTipList(tips)) {
      errors.push(`advice: "${band.id}" needs 1-3 non-empty tips`);
    }
  }
  const i18n = advice?.i18n ?? {};
  for (const lang of Object.keys(i18n)) {
    if (!TRANSLATION_LANGS.includes(lang)) errors.push(`advice: i18n language "${lang}" must be ru or kk`);
  }
  for (const lang of TRANSLATION_LANGS) {
    for (const band of AQI_BANDS) {
      const tips = i18n?.[lang]?.tips?.[band.id];
      if (tips === undefined) {
        if (release) errors.push(`advice: release needs i18n.${lang}.tips.${band.id}`);
      } else if (!isTipList(tips)) {
        errors.push(`advice: i18n.${lang}.tips.${band.id} needs 1-3 non-empty tips`);
      }
    }
  }
  return errors;
}

// Ready-made chat questions: text in all three languages; the answer is a wiki card, "air" or "events".
export function validateChatQuestions(questions, cards = []) {
  if (questions === null) return [];
  if (!Array.isArray(questions)) return ["chat-questions.json must be an array"];
  const errors = [];
  const ids = new Set();
  const cardIds = new Set((Array.isArray(cards) ? cards : []).map((c) => c?.id));
  questions.forEach((q, i) => {
    const where = `chat[${i}]${q?.id ? ` (${q.id})` : ""}`;
    if (!nonEmpty(q?.id) || !/^[a-z0-9-]+$/.test(q.id)) errors.push(`${where}: id must be kebab-case`);
    else if (ids.has(q.id)) errors.push(`${where}: duplicate id`);
    else ids.add(q.id);
    for (const lang of ["en", ...TRANSLATION_LANGS]) {
      if (!nonEmpty(q?.q?.[lang])) errors.push(`${where}: missing q.${lang}`);
    }
    const a = q?.answer;
    const ok = a === "air" || a === "events" || (typeof a === "string" && a.startsWith("card:") && cardIds.has(a.slice(5)));
    if (!ok) errors.push(`${where}: answer must be "air", "events" or "card:<existing wiki id>"`);
  });
  return errors;
}

export function validateConfig(config, { release = false } = {}) {
  if (!release) return [];
  const errors = [];
  if (!/^G-[A-Z0-9]+$/.test(config.GA_MEASUREMENT_ID ?? "")) errors.push("config: GA_MEASUREMENT_ID is not set");
  if (!isHttpUrl(config.SHEET_ENDPOINT)) errors.push("config: SHEET_ENDPOINT is not set");
  if (!isHttpUrl(config.SURVEY_URL)) errors.push("config: SURVEY_URL is not set");
  return errors;
}

async function readJson(file, { optional = false } = {}) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (optional && err.code === "ENOENT") return null;
    throw new Error(`${path.basename(file)}: ${err.message}`);
  }
}

async function main() {
  const release = process.argv.includes("--release");
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
  const wiki = await readJson(path.join(dir, "wiki.json"));
  const errors = [
    ...validateWiki(wiki, { release }),
    ...validateChatQuestions(await readJson(path.join(dir, "chat-questions.json"), { optional: true }), wiki),
    ...validateEvents(await readJson(path.join(dir, "events.json")), { release }),
    ...validateAdvice(await readJson(path.join(dir, "aqi-advice.json"), { optional: true }), { release }),
    ...validateConfig(CONFIG, { release }),
  ];
  if (errors.length) {
    console.error(`${release ? "Release" : "Data"} check failed:\n- ${errors.join("\n- ")}`);
    process.exit(1);
  }
  console.log(`${release ? "Release" : "Data"} check passed.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
