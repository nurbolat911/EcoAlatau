// UI strings in English, Russian and Kazakh. Content (cards, events, advice) carries its own
// optional translations under `i18n: { ru: {...}, kk: {...} }` and falls back to English.
export const LANGS = ["en", "ru", "kk"];
export const LANG_LABELS = { en: "EN", ru: "RU", kk: "KZ" };
export const LOCALES = { en: "en-GB", ru: "ru-RU", kk: "kk-KZ" };

export const STRINGS = {
  en: {
    tagline: "Where does this go? Is the air OK today? What's happening nearby?",
    sections_label: "Sections",
    nav_wiki: "Sorting guide",
    nav_air: "Air quality",
    nav_events: "Events",
    lang_label: "Language",
    theme_dark: "Switch to dark mode",
    theme_light: "Switch to light mode",
    loading: "Loading…",
    wiki_title: "Where do I throw this?",
    search_placeholder: "e.g. coffee cup, batteries",
    search_label: "Search items",
    wiki_load_error: "The guide could not be loaded. Please refresh the page.",
    wiki_empty: "No items in the guide yet.",
    wiki_count: "Items in the guide: {n}. Type to search.",
    wiki_not_found: "We could not find \"{q}\" in the guide.",
    wiki_results: "Results: {n}.",
    source: "Source",
    checked: "checked {date}",
    helpful_q: "Was this helpful?",
    yes: "Yes",
    no: "No",
    thanks: "Thanks for your feedback!",
    air_title: "Air quality in Almaty",
    air_loading: "Loading the latest reading…",
    air_unavailable: "Live air-quality data is unavailable right now. Please try again later.",
    air_updated: "Updated {time} (Almaty time)",
    air_source: "Source: {source}",
    air_stale: "Live data could not be loaded. Showing the last known reading from {time}.",
    pm25: "PM2.5: {v} µg/m³",
    advice_q: "What should I do?",
    band_good: "Good",
    band_moderate: "Moderate",
    band_usg: "Unhealthy for sensitive groups",
    band_unhealthy: "Unhealthy",
    band_very_unhealthy: "Very unhealthy",
    band_hazardous: "Hazardous",
    events_title: "Upcoming eco-events",
    events_error: "Events could not be loaded. Please refresh the page.",
    events_empty: "No upcoming events are listed at the moment.",
    organizer_line: "Organizer: {org} · {platform}",
    platform_telegram: "Telegram",
    platform_instagram: "Instagram",
    platform_website: "website",
    go_organizer: "Go to organizer",
    survey: "Take our 2-minute survey",
    chat_fab: "Ask a question",
    chat_title: "Ask EcoAlatau",
    chat_close: "Close",
    chat_placeholder: "e.g. where does a coffee cup go?",
    chat_send: "Send",
    chat_note: "Answers come only from the EcoAlatau sorting guide.",
    chat_hello: "Hi! Ask me where to throw something away, how the air is today, or which eco-events are coming up.",
    chat_multiple: "I'm not sure which item you mean. One of these cards may help:",
    chat_not_found: "I don't have this in the guide yet, so I won't guess. Try another word for the item.",
    chat_also: "Also see:",
    chat_open_card: "Open the card",
    chat_air: "Air quality now: AQI {aqi}, {band}.",
    chat_air_stale: "This is the last known reading; live data is unavailable.",
    chat_show_air: "Show air quality",
    chat_events: "Upcoming eco-events listed: {n}.",
    chat_events_none: "No upcoming eco-events are listed right now.",
    chat_show_events: "Show events",
    chat_helpful: "Helpful?",
    chip_1: "Where does a coffee cup go?",
    chip_2: "Where can I recycle batteries?",
    chip_3: "Is the air OK today?",
    chip_4: "Any eco-events soon?",
    footer:
      "EcoAlatau is a student prototype from the InnoTech community in Almaty. Guidance may be incomplete: check the linked source. We count anonymous clicks, searches and ratings to improve the site. There are no accounts and we do not collect personal data.",
  },
  ru: {
    tagline: "Куда это выбросить? Какой сегодня воздух? Что происходит рядом?",
    sections_label: "Разделы",
    nav_wiki: "Сортировка",
    nav_air: "Качество воздуха",
    nav_events: "События",
    lang_label: "Язык",
    theme_dark: "Включить тёмную тему",
    theme_light: "Включить светлую тему",
    loading: "Загрузка…",
    wiki_title: "Куда это выбросить?",
    search_placeholder: "например: стаканчик от кофе, батарейки",
    search_label: "Поиск предметов",
    wiki_load_error: "Не удалось загрузить справочник. Обновите страницу.",
    wiki_empty: "В справочнике пока нет предметов.",
    wiki_count: "Предметов в справочнике: {n}. Начните вводить для поиска.",
    wiki_not_found: "«{q}» не найдено в справочнике.",
    wiki_results: "Найдено: {n}.",
    source: "Источник",
    checked: "проверено {date}",
    helpful_q: "Было полезно?",
    yes: "Да",
    no: "Нет",
    thanks: "Спасибо за отзыв!",
    air_title: "Качество воздуха в Алматы",
    air_loading: "Загружаем последние данные…",
    air_unavailable: "Данные о качестве воздуха сейчас недоступны. Попробуйте позже.",
    air_updated: "Обновлено {time} (время Алматы)",
    air_source: "Источник: {source}",
    air_stale: "Не удалось загрузить актуальные данные. Показано последнее известное значение на {time}.",
    pm25: "PM2.5: {v} мкг/м³",
    advice_q: "Что делать?",
    band_good: "Хорошо",
    band_moderate: "Умеренно",
    band_usg: "Вредно для чувствительных групп",
    band_unhealthy: "Вредно",
    band_very_unhealthy: "Очень вредно",
    band_hazardous: "Опасно",
    events_title: "Ближайшие эко-события",
    events_error: "Не удалось загрузить события. Обновите страницу.",
    events_empty: "Сейчас нет запланированных событий.",
    organizer_line: "Организатор: {org} · {platform}",
    platform_telegram: "Telegram",
    platform_instagram: "Instagram",
    platform_website: "сайт",
    go_organizer: "Перейти к организатору",
    survey: "Пройдите опрос (2 минуты)",
    chat_fab: "Задать вопрос",
    chat_title: "Спросите EcoAlatau",
    chat_close: "Закрыть",
    chat_placeholder: "например: куда выбросить стаканчик?",
    chat_send: "Отправить",
    chat_note: "Ответы берутся только из справочника EcoAlatau.",
    chat_hello: "Привет! Спросите, куда выбросить вещь, какой сегодня воздух или какие скоро эко-события.",
    chat_multiple: "Не уверен, о каком предмете речь. Возможно, поможет одна из карточек:",
    chat_not_found: "Этого пока нет в справочнике, поэтому гадать не буду. Попробуйте назвать предмет иначе.",
    chat_also: "Смотрите также:",
    chat_open_card: "Открыть карточку",
    chat_air: "Качество воздуха сейчас: AQI {aqi}, {band}.",
    chat_air_stale: "Это последнее известное значение: актуальные данные недоступны.",
    chat_show_air: "Показать качество воздуха",
    chat_events: "Ближайших эко-событий в списке: {n}.",
    chat_events_none: "Сейчас в списке нет ближайших эко-событий.",
    chat_show_events: "Показать события",
    chat_helpful: "Полезно?",
    chip_1: "Куда выбросить стаканчик от кофе?",
    chip_2: "Куда сдать батарейки?",
    chip_3: "Какой сегодня воздух?",
    chip_4: "Есть ли скоро эко-события?",
    footer:
      "EcoAlatau — студенческий прототип сообщества InnoTech в Алматы. Информация может быть неполной: сверяйтесь с указанным источником. Мы анонимно считаем клики, поиски и оценки, чтобы улучшать сайт. Аккаунтов нет, личные данные мы не собираем.",
  },
  kk: {
    tagline: "Мұны қайда тастаймыз? Бүгін ауа қандай? Жақын маңда не болып жатыр?",
    sections_label: "Бөлімдер",
    nav_wiki: "Сұрыптау",
    nav_air: "Ауа сапасы",
    nav_events: "Іс-шаралар",
    lang_label: "Тіл",
    theme_dark: "Қараңғы режимге ауысу",
    theme_light: "Жарық режимге ауысу",
    loading: "Жүктелуде…",
    wiki_title: "Мұны қайда тастау керек?",
    search_placeholder: "мысалы: кофе стақаны, батарейкалар",
    search_label: "Заттарды іздеу",
    wiki_load_error: "Анықтамалықты жүктеу мүмкін болмады. Бетті жаңартыңыз.",
    wiki_empty: "Анықтамалықта әзірге заттар жоқ.",
    wiki_count: "Анықтамалықтағы заттар саны: {n}. Іздеу үшін теріңіз.",
    wiki_not_found: "«{q}» анықтамалықтан табылмады.",
    wiki_results: "Табылды: {n}.",
    source: "Дереккөз",
    checked: "тексерілді: {date}",
    helpful_q: "Бұл пайдалы болды ма?",
    yes: "Иә",
    no: "Жоқ",
    thanks: "Пікіріңізге рахмет!",
    air_title: "Алматыдағы ауа сапасы",
    air_loading: "Соңғы деректер жүктелуде…",
    air_unavailable: "Ауа сапасы туралы деректер қазір қолжетімсіз. Кейінірек қайталап көріңіз.",
    air_updated: "Жаңартылды: {time} (Алматы уақыты)",
    air_source: "Дереккөз: {source}",
    air_stale: "Ағымдағы деректерді жүктеу мүмкін болмады. {time} кезіндегі соңғы белгілі мән көрсетілген.",
    pm25: "PM2.5: {v} мкг/м³",
    advice_q: "Не істеу керек?",
    band_good: "Жақсы",
    band_moderate: "Орташа",
    band_usg: "Сезімтал топтар үшін зиянды",
    band_unhealthy: "Зиянды",
    band_very_unhealthy: "Өте зиянды",
    band_hazardous: "Қауіпті",
    events_title: "Алдағы экоіс-шаралар",
    events_error: "Іс-шараларды жүктеу мүмкін болмады. Бетті жаңартыңыз.",
    events_empty: "Қазір жоспарланған іс-шаралар жоқ.",
    organizer_line: "Ұйымдастырушы: {org} · {platform}",
    platform_telegram: "Telegram",
    platform_instagram: "Instagram",
    platform_website: "сайт",
    go_organizer: "Ұйымдастырушыға өту",
    survey: "Сауалнамадан өтіңіз (2 минут)",
    chat_fab: "Сұрақ қою",
    chat_title: "EcoAlatau-дан сұраңыз",
    chat_close: "Жабу",
    chat_placeholder: "мысалы: кофе стақанын қайда тастаймын?",
    chat_send: "Жіберу",
    chat_note: "Жауаптар тек EcoAlatau анықтамалығынан алынады.",
    chat_hello: "Сәлем! Бір затты қайда тастау керектігін, бүгінгі ауа сапасын немесе алдағы экоіс-шараларды сұраңыз.",
    chat_multiple: "Қай зат туралы айтып тұрғаныңызды нақты білмеймін. Мына карточкалардың бірі көмектесуі мүмкін:",
    chat_not_found: "Бұл әзірге анықтамалықта жоқ, сондықтан болжам жасамаймын. Затты басқаша атап көріңіз.",
    chat_also: "Сондай-ақ қараңыз:",
    chat_open_card: "Карточканы ашу",
    chat_air: "Қазіргі ауа сапасы: AQI {aqi}, {band}.",
    chat_air_stale: "Бұл соңғы белгілі мән: ағымдағы деректер қолжетімсіз.",
    chat_show_air: "Ауа сапасын көрсету",
    chat_events: "Тізімдегі алдағы экоіс-шаралар саны: {n}.",
    chat_events_none: "Қазір тізімде алдағы экоіс-шаралар жоқ.",
    chat_show_events: "Іс-шараларды көрсету",
    chat_helpful: "Пайдалы ма?",
    chip_1: "Кофе стақанын қайда тастаймын?",
    chip_2: "Батарейкаларды қайда өткізуге болады?",
    chip_3: "Бүгін ауа қандай?",
    chip_4: "Жақында экоіс-шаралар бар ма?",
    footer:
      "EcoAlatau — Алматыдағы InnoTech қауымдастығының студенттік прототипі. Ақпарат толық болмауы мүмкін: көрсетілген дереккөзді тексеріңіз. Сайтты жақсарту үшін басулар, іздеулер мен бағаларды анонимді түрде санаймыз. Аккаунт жоқ, жеке деректер жинамаймыз.",
  },
};

export function t(lang, key, vars = {}) {
  const s = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

// Localized content field with English fallback.
export function pick(obj, field, lang) {
  const v = obj?.i18n?.[lang]?.[field];
  if (typeof v === "string" && v.trim()) return v;
  if (Array.isArray(v) && v.length) return v;
  return obj?.[field];
}

// Many browsers ship without Kazakh month names ("2026 M11 30"), so Kazakh dates are built by hand.
const KK_MONTHS = ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"];
const TZ = "Asia/Almaty";

export function formatDate(date, lang, { withTime = true } = {}) {
  if (lang === "kk") {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(date)
        .map((x) => [x.type, x.value]),
    );
    const day = `${Number(p.day)} ${KK_MONTHS[Number(p.month) - 1]} ${p.year} ж.`;
    return withTime ? `${day}, ${p.hour}:${p.minute}` : day;
  }
  const opts = withTime ? { dateStyle: "medium", timeStyle: "short", timeZone: TZ } : { dateStyle: "medium", timeZone: TZ };
  return new Intl.DateTimeFormat(LOCALES[lang] ?? LOCALES.en, opts).format(date);
}

const ALIASES = { kz: "kk", kaz: "kk", rus: "ru", eng: "en" };

export function resolveLang({ urlParam, saved } = {}) {
  for (const raw of [urlParam, saved]) {
    const c = typeof raw === "string" ? raw.toLowerCase() : "";
    const lang = ALIASES[c] ?? c;
    if (LANGS.includes(lang)) return lang;
  }
  return "en";
}
