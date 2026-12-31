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

   SYNC_EVERY: tần suất tự kiểm tra DATA mới (giây). Máy cũng kiểm tra ngay khi mở lại app, khi có mạng
   trở lại và khi bấm "Đồng bộ ngay" trong Cập nhật DATA.

   Để trống SHEET_URL = DATA chỉ áp dụng trên máy đã cập nhật (nhánh Hệ thống bị ẩn).
   ============================================================ */
window.SPX_CONFIG = {
  SHEET_URL: 'https://script.google.com/macros/s/AKfycbz9T_qT8JX-FRvVkrWEfrT27LdcUzqlXhM152NtCNVIyFM2o9QMkXsPchGy8qjMajahhw/exec',
  SYNC_EVERY: 60      // giây: chu kỳ app tự hỏi Google Sheet xem có DATA mới không (tối thiểu 15)
};
