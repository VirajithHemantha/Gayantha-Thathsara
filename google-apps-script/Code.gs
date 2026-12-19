/**
 * Saves RSVPs and wishes from the wedding invitation into this spreadsheet.
 * Tabs "RSVP" and "Wishes" are created automatically.
 *
 * Setup: open the sheet > Extensions > Apps Script, replace everything with this
 * file and save. Then Deploy > New deployment > Web app, with
 *   Execute as: Me
 *   Who has access: Anyone
 * The /exec link it gives goes into SCRIPT_URL in src/App.tsx.
 */
const FORMS = {
  rsvp: { tab: "RSVP", fields: ["Name", "Guests", "Dietary Notes"] },
  wish: { tab: "Wishes", fields: ["Name", "Message"] },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const params = (e && e.parameter) || {};
    const form = Object.prototype.hasOwnProperty.call(FORMS, params.formName) ? FORMS[params.formName] : null;
    if (!form) throw new Error("Unknown form");
    if (!String(params.Name || "").trim()) throw new Error("Name is required");

    lock.waitLock(20000); // two guests may submit at the same moment
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(form.tab) || book.insertSheet(form.tab);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Date"].concat(form.fields));
      sheet.getRange(1, 1, 1, form.fields.length + 1).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date()].concat(form.fields.map((field) => clean(params[field]))));
    SpreadsheetApp.flush();
    return reply({ ok: true });
  } catch (error) {
    return reply({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

/** Opening the link in a browser shows whether the script is live. */
function doGet() {
  return reply({ ok: true, message: "Wedding form script is running" });
}

/** Keeps guest text as text, so "=..." is never run as a formula. */
function clean(value) {
  const text = String(value || "").slice(0, 2000);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
