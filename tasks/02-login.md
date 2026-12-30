# 02: Đăng nhập, đăng ký và phiên

Trạng thái: done
Phụ thuộc: 01

## Tài liệu cần đọc
- `docs/FEATURE.md` mục 2.1, 2.2
- `docs/DESIGN.md` mục 2, 3, 5, 6, 8, 9, 10, 11
- `docs/prototype/login/` (cả tab đăng ký trong `code.html`)
- `api/openapi.yaml`: phần mô tả phiên ở đầu file, tag `auth`, schema `Error`

## Endpoint
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/google/start` (điều hướng cả trang)

## Phạm vi
- API client trong `src/api/`: gắn Bearer, đọc lỗi theo schema `Error`, xử lý mất mạng.
- Gặp 401 `unauthorized`: refresh một lần rồi gửi lại request. Nhiều request cùng lỗi chỉ tạo một lần refresh.
- Mở app: gọi refresh để khôi phục phiên, có trạng thái chờ. Lỗi mạng hoặc 5xx hiện nút thử lại, không coi là đã đăng xuất.
- Route trong shell cần đăng nhập. Chưa đăng nhập hoặc hết phiên thì về `/login`, xong quay lại đúng trang cũ kèm query.
- Màn hình `/login` có hai tab; tab đang chọn nằm trên URL.
- Khối user ở sidebar hiện tên, email thật và có nút đăng xuất.
- `/login?error=…` hiện thông báo cho ba mã Google trong contract; mã lạ hiện thông báo chung.

## Khác biệt được phép so với prototype
- Bỏ "Quên mật khẩu?": không có trong FEATURE.md và contract.
- Card minh hoạ bên trái là hình tĩnh, ẩn với trình đọc màn hình. Nhãn trạng thái theo DESIGN.md mục 6 ("Nhận đề nghị", chấm success).
- Card form bo góc theo token `lg` (12px).
- Reviewer chấp nhận khi rà (chờ chủ dự án xác nhận): chữ ô nhập 13px theo DESIGN.md mục 5; ô xác nhận mật khẩu có nút hiện mật khẩu; dưới 1024px ẩn card minh hoạ và dòng tính năng; mũi tên ở khối user thay bằng nút đăng xuất; placeholder mật khẩu ở tab đăng ký là "Ít nhất 8 ký tự".

## Ngoài phạm vi
Quên mật khẩu, đổi mật khẩu, liên kết hoặc huỷ liên kết Google, sửa hồ sơ.

## Tiêu chí xong
- [x] Đăng nhập và đăng ký thành công thì vào trang đích.
- [x] Lỗi 401, 409, 422, 429, 500 và mất mạng đều có thông báo tiếng Việt; lỗi 422 nằm cạnh đúng field và được liên kết bằng `aria-describedby`.
- [x] Đăng ký kiểm tra xác nhận mật khẩu trước khi gửi; giới hạn độ dài khớp contract.
- [x] Nút gửi khoá khi đang gửi; bấm nhanh hai lần chỉ có một request.
- [x] Mở `/companies?page=2` khi chưa đăng nhập, đăng nhập xong về đúng URL đó. Đích ngoài site như `//evil.example` bị bỏ qua.
- [x] Hai request cùng nhận 401 chỉ gây một lần gọi refresh; refresh lỗi 401 thì về `/login`.
- [x] Access token không có trong localStorage, sessionStorage, URL và console.
- [x] Đăng xuất xong, nút Back không hiện lại dữ liệu.
- [x] Nút Google mở `/api/v1/auth/google/start` với `return_to` đúng.
- [x] 1280×1024 khớp `login/screen.png` trừ khác biệt được phép; 390px dùng được, không cuộn ngang.

## Ghi chú kiểm thử
Prism chỉ trả refresh thành công khi có cookie `cf_refresh`; nó không đặt cookie này. Tester dùng `page.route()` để giả lập từng trường hợp. Luồng Google thật chỉ kiểm tra được khi có backend.
