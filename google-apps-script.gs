/**
 * 5月5日 世界手衛生日《潔手百萬富翁》— Google Sheets 自動收表指令碼
 *
 * 使用方法：
 * 1. 開啟 Google Sheets（Google 試算表）→ 選單「擴充功能」→「Apps Script」
 * 2. 貼上本檔案全部程式碼並儲存
 * 3. 點選右上角「部署」→「新增部署作業」→ 類型選擇「網頁應用程式 (Web App)」
 * 4. 執行身分：我；誰可以存取：所有人 (Anyone) → 按「部署」並複製 Web App 網址
 * 5. 將網址貼入遊戲「管理員後台 → 串接 Google Sheets」，或填入 index.html 內的 DEFAULT_GOOGLE_SHEET_URL
 */
function doPost(e) {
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
    d.staffId || '',
    d.department || '',
    d.phone || '',
    d.score,
    d.totalQuestions,
    d.prizeLabel || '',
    d.qualified ? '合資格' : '未達標',
    d.lifelinesUsed || '無',
    d.durationSec || 0
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}
