# Task đang làm và sắp làm

Coder, reviewer và tester chỉ cần đọc mục của task được giao. Task xong thì chuyển thành một dòng trong `tasks/DONE.md` và xoá khỏi đây.

- **Lượt này**: làm lần lượt hết, rồi commit chung một lần.
- **Lượt sau**: task viết thêm khi lượt này đang chạy. Chỉ chuyển lên khi lượt này đã commit.

Số task tăng dần, tính tiếp từ số lớn nhất trong cả hai file. Khung của một task:

```markdown
### NN: <tên>
Trạng thái: todo | doing | blocked
Phụ thuộc: <số task hoặc "không có">

**Tài liệu cần đọc**
**Endpoint**
**Phạm vi**
**Khác biệt được phép so với prototype** (nếu có)
**Ngoài phạm vi**
**Tiêu chí xong** (checklist, kiểm tra được bằng cách chạy hoặc nhìn)
```

## Lượt này

### 04: Trang Hồ sơ & Cài đặt, phần xem
Trạng thái: todo
Phụ thuộc: 02

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 2.2, 2.3
- `docs/DESIGN.md` mục 3, 4, 5, 8 đến 11
- `docs/prototype/settings/` (card đầu tiên)

**Endpoint**
Không gọi API mới: họ tên và email lấy từ phiên đang có (`useSession`), đăng xuất dùng lại `logout` của task 02.

**Phạm vi**
- `/settings` hiện card hồ sơ: avatar chữ, họ tên, email (chỉ đọc) và nút "Đăng xuất".
- Đăng xuất ở đây và ở khối user của sidebar dùng chung một cách xử lý: khoá nút khi đang gửi, lỗi thì giữ phiên và báo.
- Làm kèm, tồn đọng của task 03: ở chế độ Danh sách của `/companies`, một tên công ty khoảng 200 ký tự không được ép hẹp cột Lĩnh vực và Địa điểm tới mức chữ bị ngắt giữa từ.

**Khác biệt được phép so với prototype**
- Họ tên và email là chữ, không phải ô nhập; chưa có số điện thoại, portfolio và dòng giới thiệu. Task 05 thêm phần sửa.
- Ẩn khối Google (task 06), hai tuỳ chọn nhắc nhở (Release 2) và khối xoá dữ liệu (chưa chốt quy định).

**Ngoài phạm vi**
Sửa hồ sơ, Google, thông báo, xoá dữ liệu.

**Tiêu chí xong**
- [ ] `/settings` hiện đúng họ tên và email của phiên; tên 100 ký tự và email 254 ký tự không làm trang cuộn ngang ở 390px.
- [ ] Đăng xuất từ trang này về `/login`, Back không hiện lại dữ liệu; lỗi 500 hoặc mất mạng thì giữ phiên và có thông báo; bấm nhanh hai lần chỉ một request.
- [ ] Đăng xuất từ sidebar (mở, thu gọn, drawer) vẫn chạy như trước.
- [ ] Bảng công ty có một tên 200 ký tự: "Thương mại điện tử" ở cột Lĩnh vực không bị ngắt giữa từ tại 1280px; bảng vẫn cuộn trong khung ở 390px.
- [ ] 1280×1024 khớp card đầu của `settings/screen.png` trừ khác biệt được phép; 390px không cuộn ngang.

## Lượt sau

Các task dưới đây chờ contract. Endpoint ghi ở đây là đề xuất trong `docs/api-requests.md`; khi làm thì theo `api/openapi.yaml`.

### 05: Sửa hồ sơ cá nhân
Trạng thái: blocked (AR-05)
Phụ thuộc: 04

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 2.3
- `docs/DESIGN.md` mục 5, 8 đến 11
- `docs/prototype/settings/` (card đầu tiên)

**Endpoint**
- `GET /api/v1/me`, `PATCH /api/v1/me` (AR-05)

**Phạm vi**
- Form trong card hồ sơ: họ tên, số điện thoại, đường dẫn portfolio hoặc LinkedIn. Email chỉ đọc.
- Lưu xong thì tên ở sidebar đổi theo ngay.
- Dùng lại các ô nhập và cách xử lý 409, 422 của task 03.

**Ngoài phạm vi**
Đổi email, đổi mật khẩu, tải ảnh đại diện, xoá tài khoản.

**Tiêu chí xong**
- [ ] Đủ trạng thái đang tải, có dữ liệu, lỗi kèm nút thử lại.
- [ ] Body đúng contract, ô để trống gửi `null`, giới hạn độ dài khớp contract; lỗi 422 nằm cạnh field.
- [ ] 409: báo, tải bản mới, không ghi đè.
- [ ] Nút lưu khoá khi đang gửi; bấm nhanh hai lần chỉ một request; lỗi 500 hoặc mất mạng giữ nội dung đã nhập.
- [ ] Lưu thành công có thông báo, tên ở sidebar cập nhật không cần tải lại trang.
- [ ] 1280×1024 khớp card đầu của `settings/screen.png` trừ khác biệt được phép; 390px form một cột, không cuộn ngang.

### 06: Liên kết và huỷ liên kết Google
Trạng thái: blocked (AR-06)
Phụ thuộc: 04

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 2.2
- `docs/DESIGN.md` mục 5, 8 đến 11
- `docs/prototype/settings/` (khối "Tài khoản Google")

**Endpoint**
- Xem, bắt đầu và huỷ liên kết (AR-06)

**Phạm vi**
- Khối "Tài khoản Google" ở `/settings`: đã liên kết với email nào, hoặc chưa liên kết; nút tương ứng.
- Huỷ liên kết phải xác nhận. Không huỷ được khi Google là cách đăng nhập duy nhất, và nói rõ lý do.
- Liên kết xong hoặc thất bại thì quay về `/settings` kèm thông báo.

**Ngoài phạm vi**
Đặt mật khẩu cho tài khoản chỉ có Google, hai tuỳ chọn nhắc nhở.

**Tiêu chí xong**
- [ ] Hiện đúng ba tình huống: chưa liên kết, đã liên kết và còn mật khẩu, chỉ có Google.
- [ ] Huỷ liên kết có hộp xác nhận, bấm nhanh hai lần chỉ một request; lỗi từ backend có thông báo tiếng Việt.
- [ ] Mỗi mã lỗi liên kết trong contract có câu riêng; mã lạ có câu chung.
- [ ] Access token không xuất hiện trong URL khi bắt đầu liên kết.
- [ ] 390px không cuộn ngang; dùng được bằng bàn phím.

### 07: Quản lý cơ hội việc làm
Trạng thái: blocked (AR-07)
Phụ thuộc: 03

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 5, 11, 12
- `docs/DESIGN.md` mục 3, 5, 7 đến 11
- `docs/prototype/jobs/` (ba chế độ xem trong `code.html`)

**Endpoint**
- `GET`, `POST /api/v1/jobs`; `GET`, `PATCH /api/v1/jobs/{job_id}`; `POST /api/v1/jobs/{job_id}/archive` (AR-07)
- `GET /api/v1/companies` để chọn công ty

**Phạm vi**
- `/jobs`: ba chế độ Thẻ, Danh sách, Phân loại theo trạng thái; tab trạng thái, tìm theo vị trí, lọc địa điểm và công ty, phân trang. Tất cả nằm trên URL, gồm `?company_id=` mà trang công ty đang trỏ tới (hiện tên công ty đang lọc và nút bỏ lọc).
- Dialog thêm và sửa: vị trí, công ty (tìm và chọn từ công ty đã lưu), địa điểm, link tin, mô tả và yêu cầu, hạn nộp, trạng thái.
- Đánh dấu không còn quan tâm hoặc hết hạn; lưu trữ có xác nhận.
- "Xem tin gốc" chỉ là link khi URL là http hoặc https.
- Một hàm format ngày dùng chung theo DESIGN.md mục 9; component StatusPill.
- Dùng lại cách làm URL, tìm kiếm, dialog, 404, 409, 422 của task 03.

**Khác biệt được phép so với prototype**
- Có thêm ô tìm, lọc công ty và phân trang.
- Phân loại chỉ nhóm trong trang hiện tại, không ghi tổng số của nhóm.
- "Tạo hồ sơ" trỏ tới `/applications?new=1&job_id=…`; task 08 làm trang đích.

**Ngoài phạm vi**
Tạo hồ sơ ứng tuyển, tự đọc tin từ website, tạo công ty mới ngay trong dialog.

**Tiêu chí xong**
- [ ] Ba chế độ hiện đúng dữ liệu; tải lại hoặc Back giữ nguyên bộ lọc, chế độ và trang. Đổi bộ lọc thì về trang 1.
- [ ] Từ `/companies` bấm "Xem cơ hội" thì chỉ thấy cơ hội của công ty đó, có đường bỏ lọc.
- [ ] Đủ trạng thái đang tải, có dữ liệu, lỗi kèm thử lại, chưa có cơ hội, lọc không thấy.
- [ ] Thêm, sửa, đổi trạng thái gửi đúng body; 404, 409, 422 xử lý như trang công ty; lưu trữ phải xác nhận.
- [ ] Ngày hiện dạng `28 Th03 2025` và không lệch ngày theo múi giờ; field null không ra "null".
- [ ] Gõ tìm nhanh không để kết quả cũ đè kết quả mới, ở cả ô tìm và ô chọn công ty.
- [ ] Link tin `javascript:` không thành link.
- [ ] 1280×1024 khớp `jobs/screen.png` trừ khác biệt được phép; 390px lưới một cột, trang không cuộn ngang.

### 08: Danh sách và tạo hồ sơ ứng tuyển
Trạng thái: blocked (AR-08)
Phụ thuộc: 07

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 6.1, 6.4, 11
- `docs/DESIGN.md` mục 3, 5 đến 11
- `docs/prototype/applications/` (bảng và chế độ Phân loại)

**Endpoint**
- `GET`, `POST /api/v1/applications` (AR-08)
- `GET /api/v1/jobs`, `GET /api/v1/jobs/{job_id}`

**Phạm vi**
- `/applications`: chế độ Danh sách và Phân loại; tìm theo công ty hoặc vị trí; lọc trạng thái, khoảng ngày ứng tuyển, công ty; sắp xếp theo ngày tạo, ngày ứng tuyển, cập nhật gần nhất; phân trang. Tất cả nằm trên URL.
- `src/lib/status.ts` theo DESIGN.md mục 6, dùng chung với StatusPill.
- Dialog tạo hồ sơ: chọn một cơ hội đã lưu, hoặc nhập mới; ngày ứng tuyển, đường dẫn, phiên bản CV, tài liệu đã dùng. `?new=1&job_id=…` mở sẵn dialog với cơ hội đó.

**Khác biệt được phép so với prototype**
- Bỏ cột ô chọn: không có thao tác hàng loạt trong FEATURE.md.
- Lọc được đủ bảy trạng thái; prototype chỉ vẽ bốn.
- Phân loại chỉ nhóm trong trang hiện tại, không ghi tổng số của nhóm.

**Ngoài phạm vi**
Chi tiết, đổi trạng thái, lịch sử và ghi chú (task 09); tải file CV lên.

**Tiêu chí xong**
- [ ] Hai chế độ hiện đúng dữ liệu; tải lại hoặc Back giữ nguyên bộ lọc. Khoảng ngày ngược bị chặn kèm thông báo.
- [ ] Từ `/companies` bấm "Xem hồ sơ liên quan" thì chỉ thấy hồ sơ của công ty đó.
- [ ] Từ `/jobs` bấm "Tạo hồ sơ" thì dialog mở sẵn đúng cơ hội; tạo xong danh sách cập nhật. `job_id` không tồn tại có thông báo.
- [ ] Đủ trạng thái đang tải, có dữ liệu, lỗi kèm thử lại, chưa có hồ sơ, lọc không thấy.
- [ ] Nhãn và màu trạng thái chỉ khai báo ở `src/lib/status.ts`.
- [ ] Body đúng contract, 422 cạnh field, bấm nhanh hai lần chỉ một request.
- [ ] 1280×1024 khớp `applications/screen.png` trừ khác biệt được phép; 390px bảng cuộn trong khung, trang không cuộn ngang.

### 09: Chi tiết hồ sơ: trạng thái, lịch sử, ghi chú
Trạng thái: blocked (AR-09)
Phụ thuộc: 08

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 6.2, 6.3, 11, 12
- `docs/DESIGN.md` mục 5, 6, 8 đến 11
- `docs/prototype/applications/` (khung chi tiết trong `code.html`)

**Endpoint**
- Chi tiết, sửa, đổi trạng thái, lịch sử, ghi chú, lưu trữ hồ sơ (AR-09)

**Phạm vi**
- Khung chi tiết mở từ danh sách và nằm trên URL, đóng lại thì danh sách giữ nguyên bộ lọc và vị trí.
- Sửa thông tin hồ sơ. Đổi trạng thái: chỉ cho chọn các bước backend trả về; danh sách phía sau cập nhật theo.
- Lịch sử thay đổi trạng thái, mới nhất ở trên.
- Nhiều ghi chú cho mỗi hồ sơ: thêm, sửa, xoá (có xác nhận).
- Lưu trữ hồ sơ, có xác nhận.

**Khác biệt được phép so với prototype**
- Nhiều ghi chú thay cho một ô duy nhất, theo FEATURE.md mục 6.3.

**Ngoài phạm vi**
Lịch phỏng vấn, công việc, tự viết luật chuyển trạng thái ở frontend.

**Tiêu chí xong**
- [ ] Mở thẳng URL chi tiết chạy được; Back đóng khung và giữ bộ lọc; hồ sơ không tồn tại có thông báo và đường quay lại.
- [ ] Chỉ hiện các trạng thái được phép; trạng thái cuối không còn bước nào thì nói rõ. Backend từ chối bước chuyển thì báo và tải lại.
- [ ] Đổi trạng thái xong, lịch sử và danh sách cùng cập nhật; 409 không ghi đè.
- [ ] Ghi chú thêm, sửa, xoá đúng; đóng khung khi ghi chú chưa lưu thì hỏi lại. Nội dung hiện dạng chữ, không render HTML.
- [ ] Focus ở trong khung, Esc đóng, focus trả về nút đã mở.
- [ ] 1280×1024 khớp khung chi tiết trong prototype trừ khác biệt được phép; 390px không cuộn ngang.

### 10: Trang tổng quan
Trạng thái: blocked (AR-10)
Phụ thuộc: 09

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 3
- `docs/DESIGN.md` mục 3, 5, 6, 7 (ghi chú về phần MVP), 8 đến 11
- `docs/prototype/dashboard/`

**Endpoint**
- `GET /api/v1/dashboard` (AR-10)
- `GET /api/v1/applications` cho bảng hồ sơ gần đây

**Phạm vi**
- Lời chào theo tên, nút "Lưu cơ hội mới" và "Tạo hồ sơ ứng tuyển" mở thẳng dialog ở `/jobs` và `/applications`.
- Bốn StatCard: cơ hội đang theo dõi, hồ sơ đã ứng tuyển, đang chờ phản hồi, đang ở vòng phỏng vấn.
- Bảng hồ sơ gần đây; bấm một dòng mở chi tiết của task 09.

**Khác biệt được phép so với prototype**
- Ẩn khối phỏng vấn sắp tới và công việc (Release 2); câu dưới lời chào và ghi chú của StatCard không nhắc tới hai phần này.

**Ngoài phạm vi**
Biểu đồ, thống kê theo thời gian, thông báo, tìm nhanh trên header.

**Tiêu chí xong**
- [ ] Số liệu đúng theo API; frontend không tự cộng từ một trang danh sách.
- [ ] Người dùng mới, chưa có dữ liệu: số 0 và hướng dẫn bước đầu tiên, không phải bảng trống.
- [ ] Số liệu lỗi mà bảng chạy, hoặc ngược lại: phần chạy được vẫn hiện, phần lỗi có nút thử lại.
- [ ] Hai nút tạo mở đúng dialog; link "Xem toàn bộ" về `/applications`.
- [ ] 1280×1024 khớp `dashboard/screen.png` trừ khác biệt được phép; 390px StatCard xếp gọn, trang không cuộn ngang.
