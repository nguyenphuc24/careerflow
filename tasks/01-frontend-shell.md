# 01: Khung frontend, token và app shell

Trạng thái: done
Phụ thuộc: không có

## Tài liệu cần đọc
- `docs/DESIGN.md` mục 1 đến 5, 7, 8, 10, 11
- `docs/prototype/companies/` (lấy phần sidebar và header)

## Endpoint
Không gọi API. Chỉ cấu hình proxy.

## Phạm vi
- Khởi tạo Vite, React, TypeScript (strict) trong `frontend/`, đúng stack ở DESIGN.md mục 1.
- Script trong `package.json`: `dev`, `build`, `typecheck`, `lint`. Stop hook `.claude/hooks/gate.sh` gọi `typecheck` và `lint`, nên phải giữ đúng hai tên này. `typecheck` phải kiểm tra cả code trong `src/`.
- Proxy `/api` của Vite tới `http://127.0.0.1:4010` (Prism); đổi đích được bằng biến môi trường `API_PROXY_TARGET`. Giữ nguyên path.
- `src/styles/tokens.css` theo mục 2, font và icon cài từ package.
- Router với các route ở mục 7. Shell là một layout route dùng chung; `/login` nằm ngoài shell.
- Sidebar, header, drawer dưới 1024px, nút thu gọn sidebar, link bỏ qua điều hướng.
- Component UI chỉ tạo cái task này dùng tới (Button, EmptyState). Cái khác để task cần nó tạo.
- Trang chưa làm hiện EmptyState "Sắp có".

## Release 2 trong shell (đã chốt)
- "Quản lý lịch trình" và "Thống kê hành trình" hiện trong nav, mở trang "Sắp có".
- Chuông và ô tìm nhanh hiện nhưng khoá, có lý do cho trình đọc màn hình. Không có chấm đỏ.

## Khác biệt được phép so với prototype
- Khối user cuối sidebar hiện icon người dùng và chữ "Tài khoản"; dữ liệu thật nối ở task 02.

## Ngoài phạm vi
Đăng nhập, API client, dark mode, test framework.

## Tiêu chí xong
- [x] `npm install`, `npm run build`, `npm run typecheck`, `npm run lint` chạy sạch.
- [x] Mọi route ở DESIGN.md mục 7 mở được; URL lạ có trang không tìm thấy và đường quay về.
- [x] Nav item đúng nhóm, đúng thứ tự, item hiện tại có `aria-current="page"`.
- [x] 1280×1024: sidebar và header khớp `companies/screen.png`.
- [x] 390px: sidebar thành drawer; mở bằng nút, đóng bằng Esc và khi chọn mục; focus trả về nút mở; trang không cuộn ngang.
- [x] Không còn mã hex ngoài `tokens.css` và file SVG logo; class màu mặc định của Tailwind không có tác dụng.
- [x] Với Prism đang chạy, `GET /api/v1/me` không có token qua dev server trả 401 đúng dạng `Error`.
