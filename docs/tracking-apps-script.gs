/**
 * Receives tracking events from the site and appends them to a Google Sheet.
 *
 * Setup (about 5 minutes):
 * 1. Create a Google Sheet. Extensions > Apps Script. Paste this file.
 * 2. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone.
 * 3. Copy the web-app URL into SHEET_ENDPOINT in public/js/config.js.
 *
 * Columns written: ts | sid | part | event | data (JSON with the details of the action).
 * The endpoint is public, so every value is length-capped and neutralised against spreadsheet formulas.
 */
const SHEET_NAME = "events";
const MAX_LEN = 500;

function safe(value) {
  let s = String(value === undefined || value === null ? "" : value).slice(0, MAX_LEN);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop "=IMPORTXML(...)" style formula injection
  return s;
}

function doPost(e) {
  try {
    const rec = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActive();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) sheet.appendRow(["ts", "sid", "part", "event", "data"]);
    sheet.appendRow([safe(rec.ts), safe(rec.sid), safe(rec.part), safe(rec.event), safe(rec.data)]);
  } catch (err) {
    // ignore malformed requests
  }
  return ContentService.createTextOutput("ok");
}
