/**
 * 5月5日 世界手衛生日《潔手百萬富翁》— Google Sheets 雙向同步指令碼（支援防撞鎖 + PIN 保護讀取）
 *
 * 使用方法：
 * 1. 開啟 Google Sheets（Google 試算表）→ 選單「擴充功能」→「Apps Script」
 * 2. 貼上本檔案全部程式碼（可自行更改下方 ADMIN_PIN），按儲存
 * 3. 點選右上角「部署」→「新增部署作業」→ 類型選擇「網頁應用程式 (Web App)」
 * 4. 執行身分：我；誰可以存取：所有人 (Anyone) → 按「部署」並複製 Web App 網址
 * 5. 將網址交給系統填入 index.html 頂部的 DEFAULT_GOOGLE_SHEET_URL（或於管理員後台儲存）
 */
var ADMIN_PIN = '0505';

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        '提交時間',
        '抽獎編號',
        '姓名',
        '員工編號',
        '工作部門',
        '聯絡電話',
        '答對題數',
        '總題數',
        '最高獎金',
        '抽獎資格',
        '已用錦囊',
        '作答秒數'
      ]);
    }

    var d = JSON.parse(e.postData.contents);
    sheet.appendRow([
      d.timestamp || '',
      d.qualified ? (d.ticketCode || '') : '',
      d.name || '',
      d.staffId ? "'" + String(d.staffId) : '',
      d.department || '',
      d.phone ? "'" + String(d.phone) : '',
      Number(d.score) || 0,
      Number(d.totalQuestions) || 10,
      d.prizeLabel || '',
      d.qualified ? '合資格' : '未達標',
      d.lifelinesUsed || '無',
      Number(d.durationSec) || 0
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var pin = (e && e.parameter && e.parameter.pin) ? String(e.parameter.pin) : '';
  if (pin !== ADMIN_PIN) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'unauthorized', message: 'Invalid PIN' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var values = sheet.getDataRange().getValues();
  var records = [];

  for (var i = values.length - 1; i >= 1; i--) {
    var r = values[i];
    if (!r[2] && !r[3]) continue;
    records.push({
      timestamp: r[0] instanceof Date
        ? Utilities.formatDate(r[0], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss')
        : String(r[0] || ''),
      ticketCode: String(r[1] || ''),
      name: String(r[2] || ''),
      staffId: String(r[3] || ''),
      department: String(r[4] || ''),
      phone: String(r[5] || ''),
      score: Number(r[6]) || 0,
      totalQuestions: Number(r[7]) || 10,
      prizeLabel: String(r[8] || ''),
      qualified: String(r[9]) === '合資格',
      lifelinesUsed: String(r[10] || '無'),
      durationSec: Number(r[11]) || 0,
      synced: true
    });
  }

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', records: records }))
    .setMimeType(ContentService.MimeType.JSON);
}
