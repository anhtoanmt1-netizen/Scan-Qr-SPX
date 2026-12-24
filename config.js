/* ============================================================
   SPX Express – Cấu hình đồng bộ DATA toàn hệ thống
   ------------------------------------------------------------
   DATA dùng chung (nhánh "Hệ thống – mọi người") được lưu trên
   một Google Sheet, thông qua một Google Apps Script nhỏ gắn vào
   chính Sheet đó. Cách bật (khoảng 3 phút):

   1) Mở Google Sheet → Tiện ích mở rộng → Apps Script.
   2) Dán toàn bộ nội dung file  google-apps-script/Code.gs  vào, bấm Lưu.
   3) Chạy hàm  setup  một lần (cấp quyền khi Google hỏi).
   4) Triển khai (Deploy) → Ứng dụng web: "Thực thi với tư cách: Tôi",
      "Ai có quyền truy cập: Bất kỳ ai" → sao chép URL kết thúc bằng /exec.
   5) Dán URL đó vào SHEET_URL bên dưới.
   6) Mở app → Cập nhật DATA → mở khóa → "Đẩy DATA hiện tại lên Google Sheet".

   Để trống SHEET_URL = DATA chỉ áp dụng trên máy đã cập nhật (nhánh Hệ thống bị ẩn).
   ============================================================ */
window.SPX_CONFIG = {
  SHEET_URL: 'https://docs.google.com/spreadsheets/d/18rf0znf83jp37peMRuGwsHUuyvDUUwMMs6xR8P-CtmE/edit?gid=0#gid=0'
};
