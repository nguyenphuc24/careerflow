# Task đã xong

Mới nhất ở trên cùng. Chi tiết cũ của task 01 đến 03: `git show 82505cc:tasks/<file>` (`01-frontend-shell.md`, `02-login.md`, `03-companies.md`).

| Task | Ngày | Mô tả | Vòng sửa | Còn lại |
|---|---|---|---|---|
| 06 | 2026-12-31 | Khối liên kết và huỷ liên kết Google ở `/settings`, thông báo khi quay về từ Google, focus sau "Thử lại" | 1 | Google và backend thật chưa thử; hiếm: hồ sơ lưu xong sau khi huỷ có thể tạm hiện lại "đã liên kết" |
| 05 | 2026-12-31 | Sửa hồ sơ cá nhân ở `/settings`, xử lý 409/422; tách form, chống gửi hai lần và khung 409 dùng chung với trang công ty | 0 | Focus sau "Thử lại" chuyển sang task 06; chưa thử với backend thật |
| 13 | 2026-12-31 | "Công ty" xuống cuối nhóm Theo dõi ở sidebar và drawer | 0 | DESIGN.md mục 4 còn ghi thứ tự cũ, chờ chủ dự án sửa |
| 11 | 2026-12-31 | Back sau đăng xuất không còn trang trắng, bảng công ty vừa khung ở 1280px, đăng xuất lỗi luôn có thông báo | 0 | Toast lỗi cũ còn hiện ở `/login`, chuyển sang task 14 |
| 04 | 2026-12-30 | Trang Hồ sơ & Cài đặt phần xem, đăng xuất dùng chung với sidebar, độ rộng cột bảng công ty | 0 | Ba lỗi nhỏ chuyển sang task 11; cookie thật chưa thử vì chưa có backend |
| 03 | 2026-12-30 | Quản lý công ty: ba chế độ xem, tìm, sắp xếp, phân trang, thêm, sửa, lưu trữ, xử lý 404/409/422 | 1 | AR-03, AR-04 đang mở |
| 02 | 2026-12-30 | Đăng nhập, đăng ký, phiên, API client, `return_to`, đăng xuất | 1 | AR-01, AR-02 đang mở; Google và cookie thật chưa thử vì chưa có backend |
| 01 | 2026-12-30 | Khung frontend, token, router, app shell | 0 | |

## Khác biệt so với prototype chờ chủ dự án xác nhận
- **02**: chữ ô nhập 13px theo DESIGN.md mục 5; ô xác nhận mật khẩu có nút hiện mật khẩu; dưới 1024px ẩn card minh hoạ và dòng tính năng; mũi tên ở khối user thay bằng nút đăng xuất; placeholder mật khẩu ở tab đăng ký là "Ít nhất 8 ký tự".
- **03**: nút icon mở website ở Thẻ và Danh sách khi website hợp lệ; Danh sách và Phân loại có đủ hai link và "Chỉnh sửa"; bảng có avatar nhưng không lặp địa điểm dưới tên vì đã có cột riêng.
- **04**: padding card hồ sơ 20px theo DESIGN.md mục 5, prototype vẽ khoảng 24px.
- **05**: ô email nền xám vì chỉ đọc; không có dòng mô tả dưới tên vì contract không có field.
- **06**: tiêu đề khối là "Liên kết tài khoản", bỏ "& Thông báo" vì hai tuỳ chọn nhắc nhở thuộc Release 2; hộp xác nhận dùng nút "Giữ liên kết".
