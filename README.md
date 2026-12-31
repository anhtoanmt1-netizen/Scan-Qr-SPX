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
- **Hệ thống (mọi người)**: ghi lên **Google Sheet** (qua Google Apps Script, xem mục “Đồng bộ bằng Google Sheet” bên dưới), mọi máy tự nhận DATA mới. Chỉ hiện khi `SHEET_URL` trong `config.js` có giá trị. Trước khi ghi, app lấy DATA mới nhất từ Sheet để không ghi đè thay đổi của người khác.

**Xóa** theo từng cấp: cả tỉnh, cả Deli station, hoặc từng dòng Ward + Sort code, rồi chọn nhánh.

**Cập nhật bằng file/link**: có bước xem trước. Chế độ **Gộp** (mặc định) hoặc **Thay thế toàn bộ**. Một dòng được xác định bằng Tỉnh + Deli station + Ward. Các trường hợp trùng một phần được hỏi để chọn *Giữ hiện tại / Dùng của file / Giữ cả hai*:
- cùng Tỉnh + Deli station + Ward nhưng **sai Sort code**;
- cùng Tỉnh + Ward + Sort code nhưng **sai Deli station**;
- cùng Tỉnh + Deli station + Sort code (mã riêng của một Ward) nhưng **sai Ward**.
Có nút chọn nhanh “Giữ tất cả hiện tại” / “Dùng tất cả của file”. Dòng giống hệt được bỏ qua.

---

## Cập nhật DATA gốc (20/12/2026)

`data.json` được tạo lại từ `9c2.xlsx`, sheet ẩn `SC_RUN` (bản “Phiên bản 19/12/2026 09:55”, 6.142 dòng, checksum SHA-256 khớp với `SC_CONFIG`). Định dạng không đổi: `[Tỉnh, Ward, Deli station, Sort code]`.
- Cột District không có trong định dạng của app nên được bỏ.
- Đã loại 8 dòng trùng hệt (còn 6.134 dòng, trong đó 86 Ward chưa có Hub/Sort được giữ với ô trống như trước, app tự bỏ qua).
- Tên Ward chuẩn hóa Unicode NFC; các giá trị khác giữ nguyên như nguồn.
- 14 Sort code khác nhau giữa `SC_RUN` và sheet “Dự phòng” đã lấy theo `SC_RUN`.

---

## Đồng bộ bằng Google Sheet (thay cho Firebase)

Link Google Sheet một mình chỉ cho *đọc*; để app *ghi* được cần một cầu nối nhỏ là Google Apps Script gắn vào chính Sheet. Cài một lần:

1. Mở Google Sheet → **Tiện ích mở rộng → Apps Script**, dán toàn bộ `google-apps-script/Code.gs`, bấm Lưu.
2. Chạy hàm **`setup`** một lần (cấp quyền khi Google hỏi). Script tạo 2 tab riêng `SPX_DATA` (DATA) và `SPX_META` (phiên bản), không đụng tới các tab bạn đang có.
3. **Triển khai → Ứng dụng web**: *Thực thi với tư cách: Tôi*, *Ai có quyền truy cập: Bất kỳ ai* → sao chép URL kết thúc bằng `/exec`.
4. Dán URL vào `config.js`: `SHEET_URL: 'https://script.google.com/macros/s/.../exec'`.
5. Mở app → Cập nhật DATA → mở khóa → **Đẩy DATA hiện tại lên Google Sheet** (làm một lần để khởi tạo).

Cách hoạt động:
- Tab `SPX_DATA` là bản DATA dùng chung (cột A Tỉnh · B Ward · C Deli station · D Sort code). Mọi thao tác nhánh Hệ thống (xóa, gộp, thay thế) ghi vào đây.
- Có thể **sửa trực tiếp** trên Sheet: sửa ô xong, các máy tự nhận DATA mới (trigger `onEdit`). Nếu xóa nguyên hàng thì dùng menu **SPX Express → Báo app tải DATA mới**.
- Mật khẩu ghi được kiểm tra ngay trong script (`PASSWORD` trong `Code.gs`, phải trùng với app). Ai có URL `/exec` đều *đọc* được DATA, nhưng *ghi* phải có mật khẩu.
- Sau khi sửa `Code.gs` phải **Deploy → Manage deployments → Edit → New version** (URL giữ nguyên).

---

## Cập nhật: hướng màn hình, khóa ô SPX, bộ quét mã nâng cao

**Hướng màn hình “Dọc”**: trình duyệt chỉ cho khóa hướng khi ở toàn màn hình hoặc app đã cài (PWA). Khi không khóa được mà máy vẫn xoay ngang, app tự xoay ngược nội dung 90° (`html.fp`) để bố cục luôn là dọc, giống khóa hướng thật (cầm máy dọc lên là hiển thị bình thường). Chỉ áp dụng cho thiết bị cảm ứng, không xoay màn hình máy tính.

**Ô SPX Tracking Number**: sau khi nhập xong (Enter, rời ô, dán) hoặc quét, ô bị **khóa**; chỉ sửa được bằng nút ✕ (xóa) rồi nhập/quét lại. Bấm nút quét ở hàng đã có mã sẽ **hỏi xác nhận** trước khi thay mã. Mã trùng thì không khóa để sửa lại. Hàng đã lưu từ trước cũng được khóa khi mở lại.

**Bộ quét mã**
- Hỗ trợ QR, Code 128/39/93, Codabar, EAN-13/8, UPC-A/E, ITF, DataMatrix, Aztec, PDF417 (quét gốc của máy khi có `BarcodeDetector`, chỉ bật đúng các loại máy hỗ trợ) và thêm DataBar khi dùng ZXing.
- Chính xác: mã đúng cấu trúc SPX hoặc mã 2D (có sửa lỗi) nhận ngay; mã vạch 1D lạ phải đọc **khớp 2 lần liên tiếp** (trong 1,5 giây) mới nhận.
- Nhanh: 30 khung hình/giây khi quét gốc, 18 khi dùng ZXing; camera 1920×1080, lấy nét liên tục; khung quét rộng hơn. Nếu quét gốc khởi động lỗi, app tự lùi về ZXing.
- Nút **Quét từ ảnh**: đọc mã từ ảnh chụp/ảnh trong máy (thử quét gốc, rồi ZXing với ảnh gốc, ảnh thu nhỏ và ảnh tăng tương phản).

---

## Đồng bộ DATA cho mọi người dùng (nâng cấp)

> **Cần cập nhật `google-apps-script/Code.gs`** (dán đè mã mới, rồi *Deploy → Manage deployments → Edit → Version: New version → Deploy*, URL `/exec` giữ nguyên). Bản app mới vẫn chạy với `Code.gs` cũ nhưng sẽ không có nhật ký/khôi phục và chưa chống ghi đè.

- **Trạng thái đồng bộ**: chấm màu ở nút DATA trên header (xanh: mới nhất · xanh dương nhấp nháy: đang đồng bộ · vàng: chờ gửi/có DATA mới · đỏ: mất kết nối/lỗi) và bảng chi tiết trong *Cập nhật DATA* kèm nút **Đồng bộ ngay**. Chu kỳ tự kiểm tra: `SYNC_EVERY` trong `config.js` (mặc định 60 giây); ngoài ra kiểm tra khi mở lại app, khi có mạng trở lại.
- **Nhận DATA mới im lặng**: khi máy khác cập nhật, máy này tự áp dụng khi *không* đang nhập/quét (không có hộp thoại mở, không gõ trong 4 giây), chỉ hiện thông báo nhỏ như “DATA hệ thống vừa cập nhật bởi Kho Huế: +3 mới · 2 đổi · −1 xóa”, kèm số hàng đã nhập được cập nhật Hub/Sort. Đang bận thì chờ, rảnh mới áp dụng.
- **Chống ghi đè**: mỗi lần ghi gửi kèm phiên bản gốc (`baseVer`); máy chủ (có khóa) từ chối nếu đã có người ghi trước. *Xóa* và *Gộp* tự lấy bản mới nhất rồi áp dụng lại (không mất thay đổi của người khác). *Thay thế toàn bộ* / *Đẩy DATA* thì hỏi trước khi ghi đè, nêu rõ người vừa cập nhật.
- **Mất mạng**: thay đổi ở nhánh Hệ thống được áp dụng tạm trên máy và xếp hàng (lưu trong `localStorage`, còn sau khi tải lại trang), tự gửi khi có mạng, tự gộp với thay đổi của người khác. Thay đổi bị từ chối (sai mật khẩu…) được gỡ và báo rõ.
- **Nhật ký & khôi phục**: tab `SPX_LOG` ghi mọi thay đổi (ai, lúc nào, nguồn, thêm/đổi/xóa), tab `SPX_HIST` giữ bản nén của 30 phiên bản gần nhất. Trong app: *Cập nhật DATA → Nhật ký & khôi phục → Khôi phục bản này* (cần mật khẩu, có kiểm tra phiên bản). Bản hiện tại không mất vì khôi phục được ghi thành phiên bản mới. Đặt *tên của bạn* để hiện trong nhật ký.

- **Đưa thay đổi cá nhân lên hệ thống**: nếu bạn đã cập nhật/xóa DATA ở nhánh cá nhân rồi mới bật đồng bộ, bấm nút **Đưa thay đổi cá nhân lên hệ thống** trong *Cập nhật DATA* (cần mật khẩu). Các thay đổi được gộp lên bản mới nhất của hệ thống (có chống ghi đè), xong thì dọn khỏi nhánh cá nhân.
- **Khi chưa bật đồng bộ**, dòng trạng thái trong *Cập nhật DATA* nêu rõ lý do: `SHEET_URL` để trống, dán nhầm link Google Sheet, hoặc URL chưa kết thúc bằng `/exec`.
