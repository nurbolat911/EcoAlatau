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
  for (const band of AQI_BANDS) {
    const tips = advice?.tips?.[band.id];
    if (tips === undefined) {
      if (release) errors.push(`advice: missing tips for "${band.id}"`);
    } else if (!Array.isArray(tips) || tips.length < 1 || tips.length > 3 || !tips.every(nonEmpty)) {
      errors.push(`advice: "${band.id}" needs 1-3 non-empty tips`);
    }
  }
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
  const errors = [
    ...validateWiki(await readJson(path.join(dir, "wiki.json")), { release }),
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
