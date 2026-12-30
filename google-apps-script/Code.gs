/**
 * SPX Express – Cầu nối lưu DATA dùng chung trên Google Sheet (phiên bản 2)
 * ------------------------------------------------------------------
 * CÁCH CÀI (làm 1 lần, khoảng 3 phút):
 *  1) Mở Google Sheet dùng làm nơi lưu DATA → menu Tiện ích mở rộng (Extensions) → Apps Script.
 *  2) Xóa mã mẫu, dán TOÀN BỘ file này vào, bấm Lưu.
 *  3) Chọn hàm "setup" ở thanh trên → bấm Chạy (Run) → cấp quyền khi Google hỏi
 *     ("Advanced" → "Go to ... (unsafe)" → Allow). Việc này tạo sẵn các tab SPX_*.
 *  4) Bấm Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment) → bánh răng → "Ứng dụng web" (Web app):
 *        Thực thi với tư cách (Execute as): Tôi (Me)
 *        Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 *     → Triển khai → sao chép "URL ứng dụng web" (kết thúc bằng /exec).
 *  5) Dán URL đó vào config.js của app:   SHEET_URL: 'https://script.google.com/macros/s/.../exec'
 *  6) Mở app → Cập nhật DATA → nhập mật khẩu → "Đẩy DATA hiện tại lên Google Sheet" (chỉ cần làm lần đầu).
 *
 *  NÂNG CẤP TỪ BẢN CŨ: dán đè file này, rồi Deploy → Manage deployments → Edit (bút chì)
 *  → Version: New version → Deploy. URL /exec giữ nguyên.
 *
 *  CÁC TAB (tự tạo, đừng đổi tên):
 *   - SPX_DATA : DATA dùng chung (A Tỉnh · B Ward · C Deli station · D Sort code). Có thể xem/sửa trực tiếp.
 *   - SPX_META : phiên bản hiện tại.
 *   - SPX_LOG  : nhật ký mọi lần thay đổi (ai, lúc nào, thêm/đổi/xóa bao nhiêu dòng).
 *   - SPX_HIST : bản lưu nén của 30 phiên bản gần nhất, dùng cho nút "Khôi phục" trong app.
 *
 *  LƯU Ý
 *  - Sửa tay ô trong SPX_DATA: các máy tự nhận DATA mới. Xóa cả hàng thì dùng menu "SPX Express → Báo app tải DATA mới".
 *  - Mật khẩu ghi DATA (PASSWORD bên dưới) phải trùng với mật khẩu trong app.
 *  - Chống ghi đè: nếu có người khác vừa cập nhật, lần ghi của bạn bị từ chối (code "conflict") để app tự gộp lại.
 */
const PASSWORD = '111291';
const TAB_DATA = 'SPX_DATA';
const TAB_META = 'SPX_META';
const TAB_LOG = 'SPX_LOG';
const TAB_HIST = 'SPX_HIST';
const HEAD = ['Tỉnh', 'Ward', 'Deli station', 'Sort code'];
const LOG_HEAD = ['Phiên bản', 'Mốc thời gian (ms)', 'Nguồn', 'Người / thiết bị', 'Số dòng', 'Thêm', 'Đổi', 'Xóa', 'Có bản lưu', 'Thời gian'];
const KEEP_SNAPSHOTS = 30;      // số phiên bản giữ lại để khôi phục
const KEEP_LOG = 300;           // số dòng nhật ký giữ lại
const CHUNK = 40000;            // ô Google Sheet tối đa 50.000 ký tự
const MANUAL_SRC = 'Chỉnh sửa trực tiếp trên Google Sheet';

function ss_(){ return SpreadsheetApp.getActiveSpreadsheet(); }
function tab_(name){ const s = ss_(); return s.getSheetByName(name) || s.insertSheet(name); }
function out_(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function txt_(v){ return String(v == null ? '' : v); }
function nowStr_(t){ return Utilities.formatDate(new Date(t), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss'); }

/* ---------- Phiên bản ---------- */
function readMeta_(){
  const v = tab_(TAB_META).getRange(1, 2, 5, 1).getValues();           // ver, src, n, time, who
  const ver = Number(v[0][0]) || 0;
  return ver ? { ver: ver, src: txt_(v[1][0]), n: Number(v[2][0]) || 0, time: Number(v[3][0]) || ver, who: txt_(v[4][0]) } : null;
}
function writeMeta_(m){
  const r = tab_(TAB_META).getRange(1, 1, 5, 2);
  r.setNumberFormat('@');                                              // luôn là văn bản, không bị hiểu thành công thức
  r.setValues([['ver', String(m.ver)], ['src', txt_(m.src)], ['n', String(m.n)], ['time', String(m.time)], ['who', txt_(m.who)]]);
}
function readRows_(){
  const sh = tab_(TAB_DATA), last = sh.getLastRow();
  if(last < 2) return [];
  return sh.getRange(2, 1, last - 1, 4).getDisplayValues()
    .map(function(r){ return r.map(function(c){ return String(c).trim(); }); })
    .filter(function(r){ return r.some(function(c){ return c !== ''; }); });
}

/* ---------- Thống kê thay đổi (dự phòng khi app không gửi kèm) ---------- */
function diff_(oldR, newR){
  const k4 = function(r){ return r.join('\u0001'); }, k3 = function(r){ return [r[0], r[2], r[1]].join('\u0001'); };
  const o4 = {}, o3 = {}, n4 = {}, n3 = {};
  oldR.forEach(function(r){ o4[k4(r)] = 1; o3[k3(r)] = 1; });
  newR.forEach(function(r){ n4[k4(r)] = 1; n3[k3(r)] = 1; });
  let add = 0, chg = 0, del = 0;
  Object.keys(n4).forEach(function(k){ if(!o4[k]){ const p = k.split('\u0001'); if(o3[[p[0], p[2], p[1]].join('\u0001')]) chg++; else add++; } });
  Object.keys(o4).forEach(function(k){ if(!n4[k]){ const p = k.split('\u0001'); if(!n3[[p[0], p[2], p[1]].join('\u0001')]) del++; } });
  return { add: add, chg: chg, del: del };
}

/* ---------- Bản lưu nén (để khôi phục) ---------- */
function snapSave_(ver, rows){
  const b64 = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(rows), 'application/octet-stream', 'd.json')).getBytes());
  const parts = []; for(let i = 0; i < b64.length; i += CHUNK) parts.push(b64.substring(i, i + CHUNK));
  const sh = tab_(TAB_HIST), start = Math.max(2, sh.getLastRow() + 1), n = parts.length;
  if(sh.getMaxRows() < start + n - 1) sh.insertRowsAfter(sh.getMaxRows(), start + n - 1 - sh.getMaxRows());
  const rg = sh.getRange(start, 1, n, 4); rg.setNumberFormat('@');
  rg.setValues(parts.map(function(p, i){ return [String(ver), String(i), String(n), p]; }));
  // giữ KEEP_SNAPSHOTS phiên bản gần nhất (các dòng được ghi nối tiếp nên bản cũ nằm ở trên)
  const last = sh.getLastRow(), vers = sh.getRange(2, 1, last - 1, 1).getValues().map(function(r){ return String(r[0]); }), uniq = [];
  vers.forEach(function(v){ if(uniq[uniq.length - 1] !== v) uniq.push(v); });
  if(uniq.length > KEEP_SNAPSHOTS){
    const firstKeep = vers.indexOf(uniq[uniq.length - KEEP_SNAPSHOTS]);
    if(firstKeep > 0) sh.deleteRows(2, firstKeep);
  }
}
function snapLoad_(ver){
  const sh = tab_(TAB_HIST), last = sh.getLastRow();
  if(last < 2) return null;
  const parts = sh.getRange(2, 1, last - 1, 4).getValues().filter(function(r){ return String(r[0]) === String(ver); });
  if(!parts.length) return null;
  parts.sort(function(a, b){ return Number(a[1]) - Number(b[1]); });
  const b64 = parts.map(function(r){ return String(r[3]); }).join('');
  return JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(b64), 'application/x-gzip', 'd.gz')).getDataAsString());
}
function snapVersions_(){
  const sh = tab_(TAB_HIST), last = sh.getLastRow(), set = {};
  if(last >= 2) sh.getRange(2, 1, last - 1, 1).getValues().forEach(function(r){ set[String(r[0])] = 1; });
  return set;
}

/* ---------- Nhật ký ---------- */
function logHead_(sh){ if(sh.getLastRow() < 1) sh.getRange(1, 1, 1, LOG_HEAD.length).setNumberFormat('@').setValues([LOG_HEAD]).setFontWeight('bold'); }
function logAdd_(e){
  const sh = tab_(TAB_LOG); logHead_(sh);
  const r = sh.getLastRow() + 1;
  if(sh.getMaxRows() < r) sh.insertRowsAfter(sh.getMaxRows(), 1);
  const rg = sh.getRange(r, 1, 1, LOG_HEAD.length); rg.setNumberFormat('@');
  rg.setValues([[String(e.ver), String(e.time), txt_(e.src), txt_(e.who), String(e.n), String(e.add || 0), String(e.chg || 0), String(e.del || 0), e.snap ? '1' : '', nowStr_(e.time)]]);
  const total = sh.getLastRow() - 1;
  if(total > KEEP_LOG) sh.deleteRows(2, total - KEEP_LOG);
}
function logRead_(limit){
  const sh = tab_(TAB_LOG), last = sh.getLastRow();
  if(last < 2) return [];
  const first = Math.max(2, last - limit + 1), have = snapVersions_();
  return sh.getRange(first, 1, last - first + 1, LOG_HEAD.length).getValues().map(function(r){
    return { ver: Number(r[0]), time: Number(r[1]), src: txt_(r[2]), who: txt_(r[3]), n: Number(r[4]) || 0, add: Number(r[5]) || 0, chg: Number(r[6]) || 0, del: Number(r[7]) || 0, snap: !!have[String(r[0])] };
  }).reverse();
}

/* ---------- Ghi DATA (dùng chung cho lưu / khôi phục) ---------- */
function write_(rows, src, who, summary, noSnap){
  const n = rows.length, sh = tab_(TAB_DATA), before = summary ? null : readRows_();
  if(sh.getMaxColumns() < 4) sh.insertColumnsAfter(sh.getMaxColumns(), 4 - sh.getMaxColumns());
  if(sh.getMaxRows() < n + 1) sh.insertRowsAfter(sh.getMaxRows(), n + 1 - sh.getMaxRows());
  const old = sh.getLastRow();
  if(old > 1) sh.getRange(2, 1, old - 1, 4).clearContent();
  sh.getRange(1, 1, 1, 4).setNumberFormat('@').setValues([HEAD]).setFontWeight('bold');
  const body = sh.getRange(2, 1, n, 4);
  body.setNumberFormat('@');                                           // giữ nguyên chữ, số 0 đầu, mã dạng "1-2"...
  body.setValues(rows);
  sh.setFrozenRows(1);
  const ver = Date.now(), sm = summary || diff_(before, rows);
  writeMeta_({ ver: ver, src: src, n: n, time: ver, who: who });
  if(!noSnap) snapSave_(ver, rows);
  logAdd_({ ver: ver, time: ver, src: src, who: who, n: n, add: sm.add, chg: sm.chg, del: sm.del, snap: !noSnap });
  SpreadsheetApp.flush();
  return ver;
}
function conflict_(cur){
  return out_({ ok: false, code: 'conflict', error: 'DATA hệ thống vừa được ' + (cur && cur.who ? cur.who : 'người khác') + ' cập nhật', meta: cur });
}

function doGet(e){
  try{
    const a = (e && e.parameter && e.parameter.action) || 'meta';
    if(a === 'meta') return out_({ ok: true, meta: readMeta_() });
    if(a === 'data') return out_({ ok: true, meta: readMeta_(), rows: readRows_() });
    if(a === 'log') return out_({ ok: true, meta: readMeta_(), log: logRead_(Math.min(200, Number(e.parameter.limit) || 60)) });
    return out_({ ok: false, error: 'Yêu cầu không hợp lệ' });
  }catch(err){ return out_({ ok: false, error: String(err) }); }
}

function doPost(e){
  const lock = LockService.getScriptLock();
  try{
    lock.waitLock(30000);                                              // tránh 2 máy ghi cùng lúc: kiểm tra phiên bản + ghi là một khối
    const b = JSON.parse((e.postData && e.postData.contents) || '{}');
    if(b.pw !== PASSWORD) return out_({ ok: false, code: 'auth', error: 'Sai mật khẩu' });
    const action = b.action || (e.parameter && e.parameter.action) || 'save', cur = readMeta_(), curVer = cur ? cur.ver : 0;
    if(!b.force && b.baseVer !== undefined && b.baseVer !== null && Number(b.baseVer) !== curVer) return conflict_(cur);
    const who = txt_(b.who).substring(0, 40) || 'Không rõ';
    if(action === 'save'){
      if(!Array.isArray(b.rows) || !b.rows.length) return out_({ ok: false, code: 'empty', error: 'DATA rỗng, từ chối ghi' });
      const rows = b.rows.map(function(r){ return [txt_(r[0]), txt_(r[1]), txt_(r[2]), txt_(r[3])]; });
      const s = b.summary && typeof b.summary === 'object' ? { add: Number(b.summary.add) || 0, chg: Number(b.summary.chg) || 0, del: Number(b.summary.del) || 0 } : null;
      return out_({ ok: true, ver: write_(rows, txt_(b.src) || 'App SPX', who, s) });
    }
    if(action === 'restore'){
      const snap = snapLoad_(b.ver);
      if(!snap || !snap.length) return out_({ ok: false, code: 'nosnap', error: 'Không còn bản lưu của phiên bản này' });
      return out_({ ok: true, ver: write_(snap, 'Khôi phục phiên bản ' + nowStr_(Number(b.ver)).substring(0, 16), who, null) });
    }
    return out_({ ok: false, error: 'Yêu cầu không hợp lệ' });
  }catch(err){ return out_({ ok: false, error: String(err) }); }
  finally{ try{ lock.releaseLock(); }catch(_){} }
}

/** Chạy 1 lần ở bước cài đặt: tạo các tab, cấp quyền. */
function setup(){
  const sh = tab_(TAB_DATA); tab_(TAB_META); logHead_(tab_(TAB_LOG)); tab_(TAB_HIST);
  if(sh.getLastRow() < 1) sh.getRange(1, 1, 1, 4).setNumberFormat('@').setValues([HEAD]).setFontWeight('bold');
  SpreadsheetApp.getUi().alert('Đã sẵn sàng. Tiếp theo: Triển khai (Deploy) → Ứng dụng web, rồi dán URL /exec vào config.js.');
}

/** Có người sửa tay ô trong tab SPX_DATA -> tăng phiên bản để mọi máy tải DATA mới. */
function onEdit(e){
  try{
    if(!e || !e.range || e.range.getSheet().getName() !== TAB_DATA) return;
    bump_(MANUAL_SRC, 'Google Sheet');
  }catch(err){}
}
function bump_(src, who){
  const ver = Date.now(), n = Math.max(0, tab_(TAB_DATA).getLastRow() - 1);
  writeMeta_({ ver: ver, src: src, n: n, time: ver, who: who });
  // gộp các lần sửa tay liên tiếp trong 10 phút thành một dòng nhật ký
  const sh = tab_(TAB_LOG), last = sh.getLastRow();
  if(last >= 2){
    const r = sh.getRange(last, 1, 1, LOG_HEAD.length).getValues()[0];
    if(txt_(r[2]) === src && ver - Number(r[1]) < 600000){
      const rg = sh.getRange(last, 1, 1, LOG_HEAD.length); rg.setNumberFormat('@');
      rg.setValues([[String(ver), String(ver), src, who, String(n), r[5], r[6], r[7], '', nowStr_(ver)]]); return;
    }
  }
  logAdd_({ ver: ver, time: ver, src: src, who: who, n: n, add: 0, chg: 0, del: 0, snap: false });
}
function onOpen(){
  SpreadsheetApp.getUi().createMenu('SPX Express').addItem('Báo app tải DATA mới', 'notifyApps').addToUi();
}
function notifyApps(){ bump_('Cập nhật thủ công từ menu Google Sheet', 'Google Sheet'); SpreadsheetApp.getActive().toast('Các máy sẽ tải DATA mới trong vài phút.'); }
