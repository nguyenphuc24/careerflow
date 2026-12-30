# 03: Quản lý công ty

Trạng thái: done
Phụ thuộc: 02

## Tài liệu cần đọc
- `docs/FEATURE.md` mục 4, 11, 12
- `docs/DESIGN.md` mục 3, 5, 7 đến 11
- `docs/prototype/companies/` (ba chế độ xem đều có trong `code.html`)
- `api/openapi.yaml`: tag `companies`, schema `Pagination`, `Error`

## Endpoint
- `GET /api/v1/companies`
- `POST /api/v1/companies`
- `GET /api/v1/companies/{company_id}`
- `PATCH /api/v1/companies/{company_id}`
- `POST /api/v1/companies/{company_id}/archive`

## Phạm vi
- `/companies`: ba chế độ Thẻ, Danh sách, Phân loại; phân trang; tìm theo tên; sắp xếp.
- Chế độ xem, `q`, `sort` và `page` nằm trên URL. Đổi `q` hoặc `sort` thì về trang 1.
- Phân loại: gọi `sort=industry` và nhóm các công ty **trong trang hiện tại**; không ghi tổng số của nhóm. Công ty không có lĩnh vực vào nhóm "Chưa phân loại".
- Dialog thêm và sửa dùng chung một form: tên, lĩnh vực, địa điểm, website, ghi chú. Mở form sửa thì lấy bản mới nhất từ API.
- Lưu trữ từ form sửa, có hộp xác nhận nói rõ cơ hội và hồ sơ liên quan vẫn giữ nguyên.
- Link "Xem cơ hội" tới `/jobs?company_id=…` và "Xem hồ sơ liên quan" tới `/applications?company_id=…`; hai trang đích chưa làm nên hiện "Sắp có".
- Thêm component UI còn thiếu mà màn hình này cần, theo DESIGN.md mục 5.

## Khác biệt được phép so với prototype
- Có thêm ô tìm, chọn sắp xếp và phân trang (DESIGN.md mục 8).
- Thẻ có cả hai link liên quan; prototype chỉ vẽ một link mỗi thẻ.
- Reviewer chấp nhận khi rà (chờ chủ dự án xác nhận): nút icon mở website ở Thẻ và Danh sách khi website hợp lệ; Danh sách và Phân loại có đủ hai link và "Chỉnh sửa"; bảng có avatar nhưng không lặp địa điểm dưới tên vì đã có cột riêng.

## Ngoài phạm vi
Xoá vĩnh viễn, xem và khôi phục công ty đã lưu trữ, lọc theo lĩnh vực, trang `/jobs` và `/applications`.

## Tiêu chí xong
- [x] Ba chế độ xem hiện đúng dữ liệu; tải lại trang hoặc bấm Back giữ nguyên chế độ, tìm kiếm, sắp xếp và trang.
- [x] Đủ trạng thái đang tải, có dữ liệu, lỗi kèm nút thử lại, chưa có công ty, tìm không thấy. Hai trạng thái rỗng có câu chữ khác nhau.
- [x] Công ty chỉ có tên (các field khác null) hiện gọn, không có chữ "null" hay dấu phân cách thừa.
- [x] Thêm và sửa gửi đúng body theo contract; field để trống gửi `null`; sửa có `version`. Lỗi 422 nằm cạnh field.
- [x] Sửa gặp 409: báo dữ liệu đã đổi, tải lại bản mới, không ghi đè.
- [x] Sửa hoặc lưu trữ gặp 404: báo và làm mới danh sách.
- [x] Lưu trữ phải xác nhận; lưu trữ mục cuối của trang cuối thì về trang trước.
- [x] Gõ tìm nhanh không để kết quả cũ đè kết quả mới.
- [x] Dialog giữ focus bên trong, Esc đóng, focus trả về nút đã mở.
- [x] 1280×1024 khớp `companies/screen.png` trừ khác biệt được phép; 390px lưới 1 cột, bảng cuộn ngang trong khung, trang không cuộn ngang.
