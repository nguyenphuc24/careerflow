# Task đã xong

Mới nhất ở trên cùng. Chi tiết cũ của task 01 đến 03: `git show 82505cc:tasks/<file>` (`01-frontend-shell.md`, `02-login.md`, `03-companies.md`).

| Task | Ngày | Mô tả | Vòng sửa | Còn lại |
|---|---|---|---|---|
| 16 | 2027-01-01 | Hiệu ứng chuyển động toàn app bằng `tw-animate-css`: trang, card, dòng bảng hiện dần; dialog, menu, thông báo có hiệu ứng khi mở | 1 | Chưa có hiệu ứng khi đóng; chưa thử Firefox, Safari |
| 15 | 2027-01-01 | Kéo thẻ kanban như thẻ thật, đặt đúng chỗ thả, đổi thứ tự trong cột bằng kéo hoặc menu "Đưa lên", "Đưa xuống" | 1 | Vị trí mất khi tải lại trang và cột hơn 100 hồ sơ có thể mất thẻ vừa đặt, chờ AR-13; lần đổi thứ tự đầu của cột vẫn tải lại danh sách; chưa thử Firefox, Safari và backend thật |
| 10 | 2026-12-31 | Trang tổng quan: bốn số liệu, hồ sơ gần đây, hướng dẫn bước đầu, lỗi từng phần | 0 | Chưa thử với backend thật |
| 12 | 2026-12-31 | Kéo thả thẻ kanban để đổi trạng thái, menu "Chuyển sang" cho bàn phím và cảm ứng | 0 | Chưa thử kéo thả trên Firefox và Safari; chưa thử với backend thật |
| 09 | 2026-12-31 | Khung chi tiết hồ sơ: sửa, đổi trạng thái, lịch sử, ghi chú, lưu trữ và khôi phục | 0 | Thông báo đang hiện thì Esc đầu tiên đóng thông báo, Esc thứ hai mới đóng khung; chưa thử với backend thật |
| 08 | 2026-12-31 | Bảng kanban bảy cột và danh sách hồ sơ, lọc, tạo hồ sơ từ cơ hội đã lưu hoặc nhập mới | 0 | Back sau khi lọc ngày bỏ luôn bộ lọc chọn ngay trước đó; chưa thử với backend thật |
| 07 | 2026-12-31 | Cơ hội việc làm: ba chế độ xem, bộ lọc, thêm, sửa, lưu trữ, khôi phục | 0 | Chưa thử với backend thật |
| 14 | 2026-12-31 | Xem và khôi phục công ty đã lưu trữ, "Hoàn tác" trên thông báo, dọn thông báo cũ khi đăng xuất | 0 | Chưa thử với backend thật |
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
- **15**: thẻ đang kéo rõ nét, nghiêng nhẹ, có shadow; DESIGN.md mục 5 còn ghi mờ 50%.
- **16**: nội dung hiện dần trong 300ms, card nhấc lên 2px khi hover; DESIGN.md mục 8 còn ghi 150ms.
