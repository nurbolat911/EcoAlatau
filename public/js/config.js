// Public identifiers only. Never put secrets here: this file is served to every visitor.
// Fill these in before the pilot (npm run validate:release checks that they are set).
export const CONFIG = {
  GA_MEASUREMENT_ID: "", // GA4 measurement id, e.g. "G-XXXXXXXXXX"
  SHEET_ENDPOINT: "", // Google Apps Script web-app URL (see docs/tracking-apps-script.gs)
  SURVEY_URL: "", // short Google Form link shown in the footer
  AQI_ENDPOINT: "api/aqi", // relative so it also works under a sub-path (GitHub Pages); falls back to Open-Meteo if missing
};
