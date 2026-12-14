/**
 * 5月5日 世界手衛生日《潔手百萬富翁》— 醫院私隱鎖定版「只寫不讀」收表指令碼
 *
 * 安全設計：
 * - 僅提供 doPost(e) 寫入功能，完全不設 doGet() 讀取介面。
 * - 任何公眾或外部人士即使取得 Web App 網址，均無法讀取試算表內任何資料。
 * - 只有此 Google 試算表擁有者（登入你的 Google 帳號）才可查閱名單及匯出 Excel / CSV。
 * - 內置 LockService 排隊鎖，防止多人同時提交撞車；保留 0 開頭的 6 位員工編號及電話。
 *
 * 更新步驟（保留原有網址，無需更改網頁）：
 * 1. 貼上本程式碼取代原有內容並按儲存
 * 2. 右上角「部署」→「管理部署作業」→ 點擊現有部署右上角的鉛筆「編輯」圖示
 * 3. 版本選擇「新版本」→ 按「部署」即完成鎖定！
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService
        .createTextOutput(JSON.stringify({ status: 'invalid' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var d = JSON.parse(e.postData.contents);
    if (!d || !d.name || !d.staffId) {
      return ContentService
        .createTextOutput(JSON.stringify({ status: 'invalid' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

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

    sheet.appendRow([
      String(d.timestamp || ''),
      d.qualified ? String(d.ticketCode || '') : '',
      String(d.name || '').slice(0, 80),
      "'" + String(d.staffId || '').slice(0, 20),
      String(d.department || '').slice(0, 100),
      "'" + String(d.phone || '').slice(0, 30),
      Number(d.score) || 0,
      Number(d.totalQuestions) || 10,
      String(d.prizeLabel || ''),
      d.qualified ? '合資格' : '未達標',
      String(d.lifelinesUsed || '無'),
      Number(d.durationSec) || 0
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
