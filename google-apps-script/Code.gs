/**
 * SPX Express – Cầu nối lưu DATA dùng chung trên Google Sheet
 * ------------------------------------------------------------------
 * CÁCH CÀI (làm 1 lần, khoảng 3 phút):
 *  1) Mở Google Sheet dùng làm nơi lưu DATA → menu Tiện ích mở rộng (Extensions) → Apps Script.
 *  2) Xóa mã mẫu, dán TOÀN BỘ file này vào, bấm Lưu.
 *  3) Chọn hàm "setup" ở thanh trên → bấm Chạy (Run) → cấp quyền khi Google hỏi
 *     ("Advanced" → "Go to ... (unsafe)" → Allow). Việc này tạo sẵn 2 tab SPX_DATA và SPX_META.
 *  4) Bấm Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment) → biểu tượng bánh răng → "Ứng dụng web" (Web app):
 *        Thực thi với tư cách (Execute as): Tôi (Me)
 *        Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 *     → Triển khai → sao chép "URL ứng dụng web" (kết thúc bằng /exec).
 *  5) Dán URL đó vào config.js của app:   SHEET_URL: 'https://script.google.com/macros/s/.../exec'
 *  6) Mở app → Cập nhật DATA → nhập mật khẩu → bấm "Đẩy DATA hiện tại lên Google Sheet" (chỉ cần làm lần đầu).
 *
 *  Sau khi SỬA mã này, phải Deploy → Manage deployments → Edit → Version: New version → Deploy
 *  (URL giữ nguyên).
 *
 *  LƯU Ý
 *  - Tab SPX_DATA: cột A Tỉnh · B Ward · C Deli station · D Sort code (dòng 1 là tiêu đề).
 *    Bạn có thể xem/sửa trực tiếp ở đây; sửa ô xong, các máy sẽ tự nhận DATA mới.
 *    Nếu XÓA CẢ HÀNG thì Google không báo cho script biết, hãy dùng menu "SPX Express → Báo app tải DATA mới".
 *  - Mật khẩu ghi DATA (PASSWORD bên dưới) phải trùng với mật khẩu trong app.
 */
const PASSWORD = '111291';
const TAB_DATA = 'SPX_DATA';
const TAB_META = 'SPX_META';
const HEAD = ['Tỉnh', 'Ward', 'Deli station', 'Sort code'];

function ss_(){ return SpreadsheetApp.getActiveSpreadsheet(); }
function tab_(name){ const s = ss_(); return s.getSheetByName(name) || s.insertSheet(name); }
function out_(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function txt_(v){ return String(v == null ? '' : v); }

function readMeta_(){
  const v = tab_(TAB_META).getRange(1, 2, 4, 1).getValues();           // ver, src, n, time
  const ver = Number(v[0][0]) || 0;
  return ver ? { ver: ver, src: txt_(v[1][0]), n: Number(v[2][0]) || 0, time: Number(v[3][0]) || ver } : null;
}
function writeMeta_(m){
  const sh = tab_(TAB_META), r = sh.getRange(1, 1, 4, 2);
  r.setNumberFormat('@');                                              // luôn là văn bản, không bị hiểu thành công thức
  r.setValues([['ver', String(m.ver)], ['src', txt_(m.src)], ['n', String(m.n)], ['time', String(m.time)]]);
}
function readRows_(){
  const sh = tab_(TAB_DATA), last = sh.getLastRow();
  if(last < 2) return [];
  return sh.getRange(2, 1, last - 1, 4).getDisplayValues()
    .map(function(r){ return r.map(function(c){ return String(c).trim(); }); })
    .filter(function(r){ return r.some(function(c){ return c !== ''; }); });
}

function doGet(e){
  try{
    const a = (e && e.parameter && e.parameter.action) || 'meta';
    if(a === 'meta') return out_({ ok: true, meta: readMeta_() });
    if(a === 'data') return out_({ ok: true, meta: readMeta_(), rows: readRows_() });
    return out_({ ok: false, error: 'Yêu cầu không hợp lệ' });
  }catch(err){ return out_({ ok: false, error: String(err) }); }
}

function doPost(e){
  const lock = LockService.getScriptLock();
  try{
    lock.waitLock(30000);                                              // tránh 2 máy ghi cùng lúc
    const b = JSON.parse((e.postData && e.postData.contents) || '{}');
    if(b.pw !== PASSWORD) return out_({ ok: false, error: 'Sai mật khẩu' });
    if(!Array.isArray(b.rows) || !b.rows.length) return out_({ ok: false, error: 'DATA rỗng, từ chối ghi' });
    const rows = b.rows.map(function(r){ return [txt_(r[0]), txt_(r[1]), txt_(r[2]), txt_(r[3])]; });
    const n = rows.length, sh = tab_(TAB_DATA);
    if(sh.getMaxColumns() < 4) sh.insertColumnsAfter(sh.getMaxColumns(), 4 - sh.getMaxColumns());
    if(sh.getMaxRows() < n + 1) sh.insertRowsAfter(sh.getMaxRows(), n + 1 - sh.getMaxRows());
    const old = sh.getLastRow();
    if(old > 1) sh.getRange(2, 1, old - 1, 4).clearContent();
    sh.getRange(1, 1, 1, 4).setNumberFormat('@').setValues([HEAD]).setFontWeight('bold');
    const body = sh.getRange(2, 1, n, 4);
    body.setNumberFormat('@');                                         // giữ nguyên chữ, số 0 đầu, mã dạng "1-2"...
    body.setValues(rows);
    sh.setFrozenRows(1);
    const ver = Date.now();
    writeMeta_({ ver: ver, src: txt_(b.src) || 'App SPX', n: n, time: ver });
    SpreadsheetApp.flush();
    return out_({ ok: true, ver: ver });
  }catch(err){ return out_({ ok: false, error: String(err) }); }
  finally{ try{ lock.releaseLock(); }catch(_){} }
}

/** Chạy 1 lần ở bước cài đặt: tạo tab, cấp quyền. */
function setup(){
  const sh = tab_(TAB_DATA); tab_(TAB_META);
  if(sh.getLastRow() < 1) sh.getRange(1, 1, 1, 4).setNumberFormat('@').setValues([HEAD]).setFontWeight('bold');
  SpreadsheetApp.getUi().alert('Đã sẵn sàng. Tiếp theo: Triển khai (Deploy) → Ứng dụng web, rồi dán URL /exec vào config.js.');
}

/** Có người sửa tay ô trong tab SPX_DATA -> tăng phiên bản để mọi máy tải DATA mới. */
function onEdit(e){
  try{
    if(!e || !e.range || e.range.getSheet().getName() !== TAB_DATA) return;
    bump_('Chỉnh sửa trực tiếp trên Google Sheet');
  }catch(err){}
}
function bump_(src){
  const ver = Date.now(), n = Math.max(0, tab_(TAB_DATA).getLastRow() - 1);
  writeMeta_({ ver: ver, src: src, n: n, time: ver });
}
function onOpen(){
  SpreadsheetApp.getUi().createMenu('SPX Express').addItem('Báo app tải DATA mới', 'notifyApps').addToUi();
}
function notifyApps(){ bump_('Cập nhật thủ công từ menu Google Sheet'); SpreadsheetApp.getActive().toast('Các máy sẽ tải DATA mới trong vài phút.'); }
