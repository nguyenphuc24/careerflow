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

(trống)

## Lượt sau

Contract đã có đủ endpoint cho các task dưới đây (AR-01 đến AR-11).

### 05: Sửa hồ sơ cá nhân
Trạng thái: todo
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
Trạng thái: todo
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

### 14: Khôi phục công ty đã lưu trữ
Trạng thái: todo
Phụ thuộc: 03

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 4, 12
- `docs/DESIGN.md` mục 5, 8 đến 11

**Endpoint**
- `GET /api/v1/companies?archived=true`, `POST /api/v1/companies/{company_id}/restore` (AR-11)

**Phạm vi**
- `/companies`: chuyển được giữa "Đang theo dõi" và "Đã lưu trữ", nằm trên URL (`?archived=true`); dùng được cùng tìm kiếm, sắp xếp, chế độ xem và phân trang.
- Khi xem mục đã lưu trữ, mỗi công ty có nút "Khôi phục" thay cho "Chỉnh sửa". Khôi phục không cần xác nhận.
- Lưu trữ xong, thông báo có nút "Hoàn tác" gọi khôi phục. `toast` nhận thêm một nút hành động để task 07 và 09 dùng lại.
- Đăng xuất lại sau một lần lỗi: toast lỗi cũ phải mất ngay, không còn hiện ở `/login` (tester task 11 phát hiện; gợi ý: `dismissToast()` khi bắt đầu đăng xuất).

**Khác biệt được phép so với prototype**
- Prototype không có chỗ xem mục đã lưu trữ và nút "Hoàn tác".

**Ngoài phạm vi**
Xoá hẳn, khôi phục nhiều mục một lúc, khôi phục cơ hội (task 07) và hồ sơ (task 09).

**Tiêu chí xong**
- [ ] Tải lại hoặc Back giữ đúng danh sách đang xem; đổi giữa hai danh sách thì về trang 1.
- [ ] Khôi phục xong công ty rời danh sách đã lưu trữ và có lại ở danh sách đang theo dõi, đủ ghi chú; khôi phục mục cuối của trang cuối không để lại trang trống.
- [ ] "Hoàn tác" chạy được cả khi đã đóng dialog hoặc sang trang khác; bấm nhanh hai lần chỉ một request.
- [ ] Khôi phục lỗi 404, 500 hoặc mất mạng: có thông báo; 404 thì tải lại danh sách.
- [ ] Chưa có mục nào được lưu trữ thì có câu riêng, khác câu của danh sách rỗng thường.
- [ ] "Hoàn tác" tới được bằng bàn phím và được đọc cho trình đọc màn hình; 390px không cuộn ngang.

### 07: Quản lý cơ hội việc làm
Trạng thái: todo
Phụ thuộc: 03, 14

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 5, 11, 12
- `docs/DESIGN.md` mục 3, 5, 7 đến 11
- `docs/prototype/jobs/` (ba chế độ xem trong `code.html`)

**Endpoint**
- `GET`, `POST /api/v1/jobs`; `GET`, `PATCH /api/v1/jobs/{job_id}`; `POST /api/v1/jobs/{job_id}/archive`; `GET /api/v1/jobs/filters` (AR-07); `POST /api/v1/jobs/{job_id}/restore` (AR-11)
- `GET /api/v1/companies` để chọn công ty

**Phạm vi**
- `/jobs`: ba chế độ Thẻ, Danh sách, Phân loại theo trạng thái; tab trạng thái, tìm theo vị trí, lọc địa điểm, công ty, loại công việc và nguồn, phân trang. Tất cả nằm trên URL, gồm `?company_id=` mà trang công ty đang trỏ tới (hiện tên công ty đang lọc và nút bỏ lọc).
- Dialog thêm và sửa: vị trí, công ty (chọn công ty đã lưu hoặc gõ tên mới), địa điểm, loại công việc, mức lương, nguồn, link tin, mô tả và yêu cầu, hạn nộp, trạng thái. Địa điểm và nguồn có gợi ý từ `jobs/filters`.
- Trạng thái "Đã ứng tuyển" do backend đặt: chỉ hiện, không cho chọn. Quá hạn nộp thì ghi rõ muốn mở lại phải đổi hạn nộp.
- Đánh dấu không còn quan tâm hoặc hết hạn; lưu trữ có xác nhận.
- Xem mục đã lưu trữ, "Khôi phục" và "Hoàn tác" như task 14.
- "Xem tin gốc" chỉ là link khi URL là http hoặc https.
- Một hàm format ngày dùng chung theo DESIGN.md mục 9; component StatusPill.
- Dùng lại cách làm URL, tìm kiếm, dialog, 404, 409, 422 của task 03.

**Khác biệt được phép so với prototype**
- Có thêm ô tìm, lọc công ty, loại công việc, nguồn và phân trang.
- Phân loại chỉ nhóm trong trang hiện tại, không ghi tổng số của nhóm.
- "Tạo hồ sơ" trỏ tới `/applications?new=1&job_id=…`; task 08 làm trang đích.

**Ngoài phạm vi**
Tạo hồ sơ ứng tuyển, tự đọc tin từ website.

**Tiêu chí xong**
- [ ] Ba chế độ hiện đúng dữ liệu; tải lại hoặc Back giữ nguyên bộ lọc, chế độ và trang. Đổi bộ lọc thì về trang 1.
- [ ] Từ `/companies` bấm "Xem cơ hội" thì chỉ thấy cơ hội của công ty đó, có đường bỏ lọc.
- [ ] Đủ trạng thái đang tải, có dữ liệu, lỗi kèm thử lại, chưa có cơ hội, lọc không thấy.
- [ ] Thêm, sửa, đổi trạng thái gửi đúng body; 404, 409, 422 xử lý như trang công ty; lưu trữ phải xác nhận.
- [ ] Khôi phục và "Hoàn tác" chạy như task 14.
- [ ] Ngày hiện dạng `28 Th03 2025` và không lệch ngày theo múi giờ; field null không ra "null".
- [ ] Gõ tìm nhanh không để kết quả cũ đè kết quả mới, ở cả ô tìm và ô chọn công ty.
- [ ] Gõ tên công ty mới rồi lưu: chỉ một request `POST /jobs`, danh sách hiện đúng công ty.
- [ ] Link tin `javascript:` không thành link.
- [ ] 1280×1024 khớp `jobs/screen.png` trừ khác biệt được phép; 390px lưới một cột, trang không cuộn ngang.

### 08: Danh sách và tạo hồ sơ ứng tuyển
Trạng thái: todo
Phụ thuộc: 07

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 6.1, 6.4, 11
- `docs/DESIGN.md` mục 3, 5 đến 11
- `docs/prototype/applications/` (`screen.png` là chế độ Phân loại; chế độ Danh sách xem trong `code.html`)

**Endpoint**
- `GET`, `POST /api/v1/applications` (AR-08)
- `GET /api/v1/jobs`, `GET /api/v1/jobs/{job_id}`

**Phạm vi**
- `/applications`: chế độ Phân loại (mặc định) và Danh sách; tìm theo công ty hoặc vị trí; lọc trạng thái, khoảng ngày ứng tuyển, công ty; sắp xếp theo ngày tạo, ngày ứng tuyển, cập nhật gần nhất. Tất cả nằm trên URL.
- Phân loại là bảng kanban bảy cột theo DESIGN.md mục 5 đến 7. Mỗi cột gọi `GET /api/v1/applications` riêng với `status` của cột và các bộ lọc đang chọn; số đếm lấy từ `total_items`; còn hồ sơ thì có nút "Xem thêm" ở cuối cột. Đang lọc một trạng thái thì chỉ hiện cột đó.
- Danh sách là bảng có phân trang; số trang nằm trên URL.
- Nút thêm ở đầu cột mở dialog tạo hồ sơ với trạng thái của cột đó; "Tạo hồ sơ mới" dùng `preparing`.
- `src/lib/status.ts` theo DESIGN.md mục 6, dùng chung với StatusPill.
- Dialog tạo hồ sơ: chọn một cơ hội đã lưu, hoặc nhập mới; ngày ứng tuyển, đường dẫn, phiên bản CV, tài liệu đã dùng. `?new=1&job_id=…` mở sẵn dialog với cơ hội đó.
- Cơ hội đã có hồ sơ (`application_count` lớn hơn 0): cảnh báo kèm link tới các hồ sơ đó (`?job_id=`), vẫn cho tạo.
- Nhập mới gửi một request `POST /applications` kèm cơ hội và công ty.

**Khác biệt được phép so với prototype**
- Bỏ cột ô chọn: không có thao tác hàng loạt trong FEATURE.md.
- Lọc được đủ bảy trạng thái và có bảy cột; prototype vẽ bốn tab và năm cột. Các khác biệt khác ở DESIGN.md mục 7.
- Thẻ chưa kéo được, chưa có menu và chưa mở chi tiết (task 09, 12).

**Ngoài phạm vi**
Chi tiết, đổi trạng thái, lịch sử và ghi chú (task 09); kéo thả (task 12); tải file CV lên.

**Tiêu chí xong**
- [ ] Hai chế độ hiện đúng dữ liệu; tải lại hoặc Back giữ nguyên bộ lọc. Khoảng ngày ngược bị chặn kèm thông báo.
- [ ] Số đếm của cột đúng `total_items` kể cả khi chưa tải hết; "Xem thêm" không lặp hồ sơ; một cột lỗi thì các cột khác vẫn hiện, cột lỗi có nút thử lại.
- [ ] Nút thêm ở cột mở dialog đúng trạng thái; tạo xong thẻ nằm ở cột đó.
- [ ] Từ `/companies` bấm "Xem hồ sơ liên quan" thì chỉ thấy hồ sơ của công ty đó.
- [ ] Từ `/jobs` bấm "Tạo hồ sơ" thì dialog mở sẵn đúng cơ hội; tạo xong danh sách cập nhật. `job_id` không tồn tại có thông báo.
- [ ] Đủ trạng thái đang tải, có dữ liệu, lỗi kèm thử lại, chưa có hồ sơ, lọc không thấy.
- [ ] Nhãn và màu trạng thái chỉ khai báo ở `src/lib/status.ts`.
- [ ] Body đúng contract, 422 cạnh field, bấm nhanh hai lần chỉ một request.
- [ ] 1280×1024 khớp `applications/screen.png` trừ khác biệt được phép; 390px bảng và các cột cuộn trong khung, trang không cuộn ngang.

### 09: Chi tiết hồ sơ: trạng thái, lịch sử, ghi chú
Trạng thái: todo
Phụ thuộc: 08, 14

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 6.2, 6.3, 11, 12
- `docs/DESIGN.md` mục 5, 6, 8 đến 11
- `docs/prototype/applications/` (`screen-detail.png`)

**Endpoint**
- Chi tiết, sửa, đổi trạng thái, lịch sử, ghi chú, lưu trữ hồ sơ (AR-09); `POST /api/v1/applications/{application_id}/restore` (AR-11)

**Phạm vi**
- Khung chi tiết là dialog ba phần như prototype: menu trái (Tổng quan, Công ty, Ghi chú, Tài liệu), nội dung, dòng thời gian. Mở từ thẻ kanban hoặc dòng trong danh sách, nằm trên URL; đóng lại thì chế độ xem, bộ lọc và vị trí giữ nguyên.
- Sửa thông tin hồ sơ. Đổi trạng thái: chỉ cho chọn các bước backend trả về; danh sách phía sau cập nhật theo.
- Lịch sử thay đổi trạng thái, mới nhất ở trên.
- Nhiều ghi chú cho mỗi hồ sơ: thêm, sửa, xoá (có xác nhận).
- Lưu trữ hồ sơ, có xác nhận; "Hoàn tác" như task 14.
- `/applications?archived=true`: xem hồ sơ đã lưu trữ, luôn ở chế độ Danh sách. Khung chi tiết của hồ sơ đã lưu trữ chỉ xem được, có nút "Khôi phục".

**Khác biệt được phép so với prototype**
- Nhiều ghi chú thay cho một ô duy nhất, theo FEATURE.md mục 6.3.
- Không có tab "Liên hệ" và "Công việc"; "Lưu trữ" thay cho "Xóa" (DESIGN.md mục 7).

**Ngoài phạm vi**
Kéo thả (task 12), lịch phỏng vấn, công việc, tự viết luật chuyển trạng thái ở frontend.

**Tiêu chí xong**
- [ ] Mở thẳng URL chi tiết chạy được; Back đóng khung và giữ bộ lọc; hồ sơ không tồn tại có thông báo và đường quay lại.
- [ ] Chỉ hiện các trạng thái được phép; `allowed_transitions` rỗng (hồ sơ đã lưu trữ) thì nói rõ. Backend từ chối bước chuyển thì báo và tải lại.
- [ ] Đổi trạng thái xong, lịch sử và danh sách cùng cập nhật; 409 không ghi đè.
- [ ] Khôi phục xong hồ sơ về đúng cột cũ, lịch sử và ghi chú còn đủ, không thêm mục lịch sử.
- [ ] Ghi chú thêm, sửa, xoá đúng; đóng khung khi ghi chú chưa lưu thì hỏi lại. Nội dung hiện dạng chữ, không render HTML.
- [ ] Focus ở trong khung, Esc đóng, focus trả về nút đã mở.
- [ ] 1280×1024 khớp `applications/screen-detail.png` trừ khác biệt được phép; 390px không cuộn ngang.

### 12: Kéo thả thẻ hồ sơ trên bảng kanban
Trạng thái: todo
Phụ thuộc: 09

**Tài liệu cần đọc**
- `docs/FEATURE.md` mục 6.2
- `docs/DESIGN.md` mục 5 đến 8, 11
- `docs/prototype/applications/` (kéo thử trong `code.html`)

**Endpoint**
- `POST /api/v1/applications/{id}/status` (AR-09)
- `allowed_transitions` và `version` trên từng hồ sơ của `GET /api/v1/applications` (AR-08)

**Phạm vi**
- Kéo thẻ sang cột khác để đổi trạng thái, theo DESIGN.md mục 8. Dùng lại lời gọi API đổi trạng thái của task 09.
- Menu trên thẻ: "Xem chi tiết", "Chuyển sang" với các trạng thái được phép.
- Đổi xong thì tải lại hai cột liên quan; vị trí trong cột theo cách sắp xếp đang chọn.

**Khác biệt được phép so với prototype**
- Cột không được phép thì không nhận thẻ; prototype cho thả vào mọi cột.

**Ngoài phạm vi**
Tự sắp thứ tự thẻ trong một cột, kéo nhiều thẻ, kéo bằng cảm ứng (dùng menu), thêm thư viện kéo thả.

**Tiêu chí xong**
- [ ] Thả vào cột được phép: thẻ sang cột mới ngay, số đếm hai cột đúng, gửi đúng một request có `version`; dòng thời gian có thêm một mục.
- [ ] Khi đang kéo, cột được phép nổi bật; thả vào cột không được phép, cột cũ hoặc ra ngoài thì không gửi request.
- [ ] 409 (`version_conflict`, `invalid_transition`), 404, 500 hoặc mất mạng: thẻ về cột cũ, có thông báo; 409 và 404 thì tải lại.
- [ ] Thẻ đang gửi không kéo tiếp được.
- [ ] Chỉ dùng bàn phím, hoặc ở 390px, vẫn đổi được trạng thái qua menu; kết quả được đọc cho trình đọc màn hình.
- [ ] Thẻ có `allowed_transitions` rỗng thì không kéo được và menu nói rõ lý do.
- [ ] 1280×1024 khớp `applications/screen.png` trừ khác biệt được phép; 390px trang không cuộn ngang.

### 10: Trang tổng quan
Trạng thái: todo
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
