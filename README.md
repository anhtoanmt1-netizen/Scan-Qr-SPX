# SPX QR Data Entry PWA

Ứng dụng tĩnh chạy trên GitHub Pages, tối ưu điện thoại.

## Tệp
- `index.html`: giao diện và CSS responsive.
- `app.js`: quét QR, gợi ý Ward, giọng nói, kiểm tra trùng, nhập DATA, xuất/chia sẻ Excel.
- `data.json`: dữ liệu khởi tạo được tạo từ tệp DATA người dùng cung cấp.
- `manifest.json`, `sw.js`, `icon.svg`: cài đặt PWA và cache khung ứng dụng.

## Đưa lên GitHub Pages
1. Tạo repository mới trên GitHub.
2. Upload tất cả tệp ở thư mục này lên root repository.
3. Mở **Settings → Pages**.
4. Trong **Build and deployment**, chọn **Deploy from a branch**.
5. Chọn nhánh `main`, thư mục `/(root)`, bấm **Save**.
6. Chờ GitHub cung cấp URL Pages; mở URL đó bằng Chrome Android hoặc Safari iPhone.
7. Cấp quyền camera/microphone khi trình duyệt hỏi.

## Dùng trên điện thoại
- Android/Chrome: menu ⋮ → Install app hoặc Add to Home screen.
- iPhone/Safari: nút Share → Add to Home Screen.
- Quét QR: nhấn **Quét QR**, cho phép camera, hướng camera sau vào QR.
- Cập nhật DATA: nhấn **↑ DATA**, nhập mật khẩu `111291`, chọn file `.xlsx`/`.xls`/`.csv` có cột Tỉnh, Ward, Deli station, Sort code. File mới được lưu trên trình duyệt hiện tại.
- Hoàn tất: nhấn **Xong · Xuất Excel**.

## Lưu ý quan trọng
- GitHub Pages là hosting tĩnh. Mật khẩu `111291` chỉ là lớp chặn thao tác trên giao diện; không phải bảo mật thực sự vì có thể đọc được trong mã JavaScript. Không dùng mật khẩu này để bảo vệ dữ liệu nhạy cảm. Muốn bảo mật thật sự cần backend xác thực.
- DATA cập nhật được lưu trong localStorage của trình duyệt/thiết bị đó, không tự đồng bộ sang thiết bị khác.
- QR và giọng nói cần quyền camera/microphone. Camera chỉ hoạt động trên HTTPS hoặc localhost. Thư viện quét QR và SheetJS tải từ CDN nên lần đầu cần Internet.
- Nhận dạng giọng nói tiếng Việt phụ thuộc trình duyệt; Chrome Android thường hỗ trợ tốt hơn. Có thể gõ Ward nếu không có SpeechRecognition.
- Service Worker cache tệp ứng dụng và `data.json`; các thư viện CDN bên ngoài có thể cần Internet khi tải lần đầu.
- Tên tỉnh được bỏ tiền tố “Tỉnh” ở đầu và so sánh không dấu/không phân biệt hoa thường khi tìm kiếm. Không tự ý đổi tên địa giới hành chính sang danh mục mới nếu dữ liệu nguồn chưa cập nhật.

---

## Cập nhật: Cập nhật DATA từ file & âm báo

**Cập nhật từ file (.xlsx / .xls / .csv)**
- CSV tự nhận mã hóa (UTF-8, UTF-8 BOM, UTF-16, Windows-1258) và dấu phân cách (`,` `;` Tab) nên không còn lỗi font tiếng Việt. Chữ Việt tách dấu (NFC) cũng được chuẩn hóa.
- Nút **Tải file mẫu (.xlsx)** trong hộp “Cập nhật DATA”: 4 cột A Tỉnh · B Ward · C Deli station · D Sort code, kèm dòng **Mô tả** và **Ví dụ** tiếng Việt cho từng cột.
- Khi tải lên, app tự bỏ qua mọi dòng bắt đầu bằng `Mô tả`, `Ví dụ`, `Ghi chú` (giữ hay xóa đều được), tự tìm dòng tiêu đề và nhận đúng cột theo tên, lấy sheet đầu tiên có dữ liệu.

**Âm báo khi nhập thành công**
- Mặc định là file `ting_spx.mp3` (tùy chọn “1. Mặc định” trong Cài đặt). Các âm 2, 3 và tắt âm giữ nguyên. Âm lỗi vẫn là tiếng cảnh báo tổng hợp.
- `sw.js` đã cache file này (phiên bản cache `spx-scan-v12`).

**Quét liên tục + Ward chung (nhập/bắn mã vào ô SPX)**
- Khi bật Quét liên tục và Ward chung đã khớp Hub, bắn hoặc nhập mã vào ô SPX Tracking Number rồi nhấn Enter (máy bắn mã), dán mã, hoặc rời ô: app tự điền Ward, Hub, Sort code của Ward chung và chuyển con trỏ sang ô SPX của hàng trống kế tiếp (tự tạo hàng mới nếu hết).
- Mã trùng thì báo lỗi, không điền, không chuyển hàng. Hàng đã tự chọn Ward riêng thì giữ nguyên Ward đó.

---

## Cập nhật: Mật khẩu số · Xem/chỉnh DATA · Gộp DATA · 2 nhánh

**Bảng đã xuất file**: có nút **Sao chép tất cả SPX Tracking Number (N)**, mỗi mã một dòng, giữ nguyên danh sách ngay cả sau khi bấm “Xóa danh sách & làm mới”.

**Mật khẩu**: bấm nút khóa trong “Cập nhật DATA” sẽ hiện bàn phím số (nhập đủ 6 số là tự kiểm tra, sai thì rung). Mở khóa có hiệu lực đến khi đóng hộp Cập nhật DATA. Xem DATA không cần mật khẩu.

**Xem DATA** (nút “Xem DATA: Tỉnh → Deli station → Ward”): cây nhánh Tỉnh → Deli station → Ward + Sort code, có ô tìm kiếm (không cần gõ dấu).

**Hai nhánh áp dụng**
- **Cá nhân (máy này)**: lưu ở `localStorage` (`spx_pers`) dưới dạng lớp phủ lên DATA hệ thống (thêm / xóa / thay thế toàn bộ). DATA hệ thống cập nhật sau đó thì thay đổi cá nhân vẫn được giữ. Có thể khôi phục từng mục đã xóa hoặc bỏ mọi thay đổi cá nhân.
- **Hệ thống (mọi người)**: ghi lên Firebase, mọi máy nhận qua cơ chế đồng bộ sẵn có. Chỉ hiện khi `SYNC_URL` trong `config.js` có giá trị. Trước khi ghi, app lấy DATA mới nhất từ máy chủ để không ghi đè thay đổi của người khác.

**Xóa** theo từng cấp: cả tỉnh, cả Deli station, hoặc từng dòng Ward + Sort code, rồi chọn nhánh.

**Cập nhật bằng file/link**: có bước xem trước. Chế độ **Gộp** (mặc định) hoặc **Thay thế toàn bộ**. Một dòng được xác định bằng Tỉnh + Deli station + Ward. Các trường hợp trùng một phần được hỏi để chọn *Giữ hiện tại / Dùng của file / Giữ cả hai*:
- cùng Tỉnh + Deli station + Ward nhưng **sai Sort code**;
- cùng Tỉnh + Ward + Sort code nhưng **sai Deli station**;
- cùng Tỉnh + Deli station + Sort code (mã riêng của một Ward) nhưng **sai Ward**.
Có nút chọn nhanh “Giữ tất cả hiện tại” / “Dùng tất cả của file”. Dòng giống hệt được bỏ qua.
