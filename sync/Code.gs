/**
 * Match Record Sheet — sync between devices.
 * Paste this into Extensions > Apps Script of a new Google Sheet,
 * change SYNC_CODE below, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone).
 */
const SYNC_CODE = 'change-this-to-your-own-code';
const SHEET_NAME = 'matches';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['id', 'updated', 'deleted', 'server_time', 'data']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) { return handle_(e.parameter || {}); }

function doPost(e) {
  let p = {};
  try { p = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'Bad request' }); }
  return handle_(p);
}

function handle_(p) {
  if (SYNC_CODE === 'change-this-to-your-own-code') return json_({ ok: false, error: 'Set SYNC_CODE in the script first' });
  if (p.key !== SYNC_CODE) return json_({ ok: false, error: 'Wrong sync code' });
  const sh = sheet_();

  if (p.op === 'list') {
    const since = Number(p.since) || 0;
    const rows = sh.getDataRange().getValues().slice(1);
    const matches = rows
      .filter(r => r[0] && Number(r[3]) > since)
      .map(r => ({ id: String(r[0]), updated: Number(r[1]), deleted: !!r[2], data: r[2] ? '' : String(r[4]) }));
    return json_({ ok: true, now: Date.now(), matches: matches });
  }

  if (p.op === 'put') {
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const values = sh.getDataRange().getValues();
      const at = {};
      for (let i = 1; i < values.length; i++) at[String(values[i][0])] = i + 1;
      const now = Date.now();
      const saved = [];
      (p.matches || []).forEach(m => {
        if (!m || !m.id) return;
        const rowNo = at[m.id];
        if (rowNo && Number(values[rowNo - 1][1]) > Number(m.updated)) return; // newer copy already stored
        const data = m.deleted ? '' : String(m.data || '');
        if (data.length > 49000) return; // Google Sheets cell limit
        const row = [m.id, Number(m.updated) || now, m.deleted ? 1 : '', now, data];
        if (rowNo) sh.getRange(rowNo, 1, 1, 5).setValues([row]);
        else { sh.appendRow(row); at[m.id] = sh.getLastRow(); }
        saved.push(m.id);
      });
      return json_({ ok: true, now: now, saved: saved });
    } finally {
      lock.releaseLock();
    }
  }
  return json_({ ok: false, error: 'Unknown request' });
}
