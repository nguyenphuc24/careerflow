# CareerFlow

Ứng dụng theo dõi hành trình tìm việc. Trả lời và viết UI bằng tiếng Việt.

## Phân vai
- Chủ dự án làm backend (Go, Chi, PostgreSQL) và sở hữu API contract `api/openapi.yaml`.
- Agent chỉ làm `frontend/` (React, TypeScript, Vite, Tailwind v4).

## Nơi agent được ghi
`frontend/`, `tasks/`, `docs/STATE.md`, `docs/api-requests.md`. Ngoài ra chỉ đọc.
Không lách qua Bash để sửa `backend/`, `migrations/`, `api/` hoặc đọc `.env`.

## Tài liệu (đọc phần cần dùng, không chép lại)
| Cần biết | Đọc |
|---|---|
| Chức năng, phạm vi MVP | `docs/FEATURE.md` |
| Giao diện, token, component, hành vi, điều cấm | `docs/DESIGN.md` |
| Bố cục từng màn hình | `docs/prototype/<màn hình>/screen.png`, `code.html` |
| Endpoint, kiểu dữ liệu, mã lỗi | `api/openapi.yaml` |
| Task cần làm (chi tiết) | `tasks/TODO.md` |
| Đang làm tới đâu, task đã xong | `docs/STATE.md`, `tasks/DONE.md` |
| Lộ trình chung | `PLAN.md` |

Khi tài liệu mâu thuẫn: theo thứ tự ở `docs/DESIGN.md` mục 0. Vẫn chưa rõ thì hỏi.

## API
- Contract là nguồn duy nhất cho endpoint, field và enum. Không tự đoán.
- Thiếu hoặc sai contract: ghi một mục vào `docs/api-requests.md`, báo lại, không làm phần phụ thuộc vào nó.
- Khi chưa có backend: chạy Prism từ contract. Không viết dữ liệu giả trong app.
- Access token chỉ giữ trong bộ nhớ, không ghi vào localStorage hay sessionStorage.

## Cách viết code
- Thay đổi nhỏ nhất đáp ứng đủ task; dùng lại thứ có sẵn trước khi viết mới.
- Không thêm dependency ngoài `docs/DESIGN.md` mục 1 nếu task không ghi.
- Commit theo lượt: mọi task ở "Lượt này" trong `tasks/TODO.md` đã PASS thì phiên chính tạo một commit chung, dạng `feat(frontend): <nội dung> (task NN-MM)`. Chỉ stage file thuộc lượt đó. Lượt còn task chưa PASS thì chưa commit; task viết thêm giữa chừng để "Lượt sau". Subagent không commit; không push khi chưa được yêu cầu.

## Định nghĩa hoàn thành
1. Đạt mọi tiêu chí của task trong `tasks/TODO.md` và `docs/DESIGN.md` mục 11.
2. `npm run typecheck` và `npm run lint` trong `frontend/` không lỗi.
3. Reviewer và tester đều PASS.
4. Task đã chuyển từ `tasks/TODO.md` sang một dòng trong `tasks/DONE.md`; `docs/STATE.md` đã cập nhật.

Chạy lượt task tiếp theo: `/next-task`.
