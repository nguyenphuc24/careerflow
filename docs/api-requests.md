# Yêu cầu API

Agent ghi khi contract thiếu hoặc sai. Chủ dự án quyết định và sửa `api/openapi.yaml`.
Trạng thái: `mở`, `đã nhận`, `từ chối`.

Mẫu một mục:

```markdown
### AR-01: <tên ngắn>
- Trạng thái: mở
- Task: <số task>
- Cần gì: <endpoint, field hoặc mã lỗi>
- Vì sao: <màn hình và hành vi cần nó, kèm mục trong FEATURE.md hoặc DESIGN.md>
- Đề xuất: <request/response gợi ý>
- Phần bị chặn: <phần của task phải chờ>
```

## Danh sách
### AR-01: Giữ `return_to` khi đăng nhập Google thất bại
- Trạng thái: mở
- Task: 02
- Cần gì: `GET /api/v1/auth/google/callback` khi thất bại chuyển về `/login` kèm cả `return_to` đã nhận ở `/auth/google/start`.
- Vì sao: contract hiện chỉ trả `/login?error=<mã>`. Người dùng huỷ Google rồi đăng nhập bằng email sẽ về `/` thay vì trang cũ (DESIGN.md mục 8, phiên hết hạn).
- Đề xuất: `Location: /login?error=google_cancelled&return_to=%2Fcompanies%3Fpage%3D2`; bỏ `return_to` nếu là `/`.
- Phần bị chặn: không. Frontend đã đọc `return_to` cùng `error`, backend thêm là chạy.

### AR-02: Lỗi ở `google/start` phải chuyển về trang đăng nhập
- Trạng thái: mở
- Task: 02
- Cần gì: `GET /api/v1/auth/google/start` khi lỗi trả 302 về `/login`, thay cho 422 và 500 dạng JSON.
- Vì sao: contract yêu cầu mở endpoint này bằng điều hướng cả trang, nên người dùng sẽ thấy JSON thô và app không hiện được thông báo lỗi (DESIGN.md mục 8, trạng thái lỗi).
- Đề xuất: `Location: /login?error=google_failed`. `400` của `/auth/google/callback` cũng do trình duyệt mở trực tiếp, nên xử lý giống vậy.
- Phần bị chặn: không. Frontend đã có thông báo cho `google_failed`.

### AR-03: Thứ tự ổn định khi trùng giá trị sắp xếp
- Trạng thái: mở
- Task: 03
- Cần gì: `GET /api/v1/companies` quy định thứ tự phụ khi nhiều công ty trùng giá trị `sort`.
- Vì sao: `sort=industry` có nhiều giá trị trùng. Thứ tự không ổn định làm một công ty lặp ở hai trang hoặc không hiện ở trang nào (task 03, chế độ Phân loại); frontend không tự sửa được.
- Đề xuất: mọi `sort` có `id` làm khoá phụ cuối; riêng `industry` thêm `name` trước `id`.
- Phần bị chặn: không.

### AR-04: Vị trí công ty không có lĩnh vực khi `sort=industry`
- Trạng thái: mở
- Task: 03
- Cần gì: quy định `industry` null đứng đầu hay cuối.
- Vì sao: quyết định nhóm "Chưa phân loại" nằm ở đâu. Frontend giữ đúng thứ tự API trả về.
- Đề xuất: luôn ở cuối.
- Phần bị chặn: không.

### AR-05: Xem và sửa hồ sơ cá nhân
- Trạng thái: mở
- Task: 05
- Cần gì: `PATCH /api/v1/me`; `User` có thêm số điện thoại, đường dẫn hồ sơ và `version`.
- Vì sao: contract chỉ có `GET /api/v1/me` với họ tên và email (FEATURE.md mục 2.3).
- Đề xuất: `phone` (null, tối đa 20 ký tự), `portfolio_url` (null, chỉ http/https, tối đa 2048), `version`. `PATCH` nhận `version` và các field cần đổi, trả `User`; lỗi 401, 409 `version_conflict`, 422. Không cho đổi email.
- Phần bị chặn: cả task 05.

### AR-06: Liên kết và huỷ liên kết Google
- Trạng thái: mở
- Task: 06
- Cần gì: biết tài khoản có những cách đăng nhập nào; bắt đầu liên kết khi đang đăng nhập; huỷ liên kết.
- Vì sao: FEATURE.md mục 2.2. `google/start` hiện chỉ để đăng nhập, và là điều hướng cả trang nên không gửi được Bearer.
- Đề xuất: `User` có `has_password` và `google_email` (null khi chưa liên kết). `POST /api/v1/me/google/link` (có Bearer) trả `{ "authorize_url": "…" }` để frontend điều hướng; xong thì quay về `/settings?google=linked` hoặc `/settings?error=<mã>`, có mã riêng khi Google đó thuộc tài khoản khác. `DELETE /api/v1/me/google` trả 204; 409 `last_sign_in_method` khi đó là cách đăng nhập duy nhất.
- Phần bị chặn: cả task 06.

### AR-07: Cơ hội việc làm
- Trạng thái: mở
- Task: 07
- Cần gì: danh sách, tạo, xem, sửa, lưu trữ cơ hội; enum trạng thái cơ hội.
- Vì sao: FEATURE.md mục 5. Prototype có "Quan tâm", "Đã ứng tuyển", "Hết hạn"; FEATURE.md còn có "không còn quan tâm".
- Đề xuất: đường dẫn `/api/v1/jobs` cùng kiểu với companies (`version`, `archive`, `Pagination`, thứ tự ổn định như AR-03). Field: `title`, `company` (`id`, `name`), `location`, `url`, `description`, `salary` (chữ, null), `deadline` (`date`, null), `status`. Enum: `interested`, `applied`, `expired`, `not_interested`. Lọc: `q`, `company_id`, `location`, `status`, `sort`, `page`, `page_size`.
- Cần chốt: `applied` do backend tự đặt khi có hồ sơ hay người dùng tự chọn; `expired` tự đặt theo `deadline` hay tự chọn; danh sách địa điểm cho bộ lọc lấy từ đâu.
- Phần bị chặn: cả task 07, kéo theo 08 đến 10.

### AR-08: Danh sách và tạo hồ sơ ứng tuyển
- Trạng thái: mở
- Task: 08
- Cần gì: `GET` và `POST /api/v1/applications`.
- Vì sao: FEATURE.md mục 6.1, 6.2, 6.4. Contract mới có enum `ApplicationStatus`. Bảng kanban gọi danh sách một lần cho mỗi trạng thái (7 request) và lấy số đếm từ `total_items`; khi kéo thẻ phải biết ngay cột nào được nhận, nên từng hồ sơ trong danh sách cần `allowed_transitions` và `version`.
- Đề xuất: field `job` (`id`, `title`, `salary`), `company` (`id`, `name`, `location`), `status`, `applied_on` (`date`, null), `url`, `cv_version`, `documents`, `allowed_transitions` (`ApplicationStatus[]`), `version`, `created_at`, `updated_at`. `POST` nhận `status` ban đầu, mặc định `preparing`. Lọc: `q`, `status`, `company_id`, `applied_from`, `applied_to`, `sort` (`created_at`, `applied_on`, `updated_at`), `page`, `page_size`.
- Cần chốt: khi "nhập thông tin mới" thì `POST` nhận kèm cơ hội và công ty mới trong một transaction, hay frontend phải tạo lần lượt (có thể dở dang nếu lỗi giữa chừng; nên chọn cách đầu); một cơ hội có được nhiều hồ sơ không; tạo hồ sơ với trạng thái ban đầu nào thì được (đề xuất cả bảy: nút thêm có ở mọi cột, và người dùng có thể nhập lại hồ sơ đã nộp từ trước).
- Phần bị chặn: cả task 08, kéo theo 09, 10 và 12.

### AR-09: Chi tiết hồ sơ, đổi trạng thái, lịch sử và ghi chú
- Trạng thái: mở
- Task: 09, 12
- Cần gì: xem, sửa, lưu trữ một hồ sơ; đổi trạng thái; lịch sử; thêm, sửa, xoá ghi chú.
- Vì sao: FEATURE.md mục 6.2, 6.3. DESIGN.md mục 8: chỉ cho chọn các bước chuyển backend cho phép, nên frontend cần nhận danh sách đó.
- Đề xuất: `GET`, `PATCH /api/v1/applications/{id}` và `POST …/archive`; chi tiết có `allowed_transitions: ApplicationStatus[]`. `POST …/status` nhận `version`, `status`; 409 `version_conflict`, 409 `invalid_transition`. `GET …/events` trả `from_status`, `to_status`, `created_at`. `GET`, `POST …/notes`; `PATCH`, `DELETE …/notes/{note_id}`.
- Cần chốt: luật chuyển trạng thái, gồm có cho chuyển ngược không (đề xuất có, ví dụ `interview` về `reviewing`, và mở lại được `rejected`, `withdrawn`: kéo thả dễ thả nhầm cột, chỉ cho đi tới thì không sửa lại được; lịch sử vẫn ghi đủ từng lần chuyển).
- Phần bị chặn: cả task 09 và 12, kéo theo 10.

### AR-10: Số liệu trang tổng quan
- Trạng thái: mở
- Task: 10
- Cần gì: một endpoint trả các số đếm.
- Vì sao: FEATURE.md mục 3. Danh sách có phân trang nên frontend không tự đếm được.
- Đề xuất: `GET /api/v1/dashboard` trả `tracked_jobs`, `tracked_jobs_this_week`, `applications_total`, `companies_applied`, `applications_by_status` (đủ bảy trạng thái).
- Cần chốt: "đang chờ phản hồi" gồm những trạng thái nào (đề xuất `applied` và `reviewing`); hồ sơ `preparing` có tính là đã ứng tuyển không (đề xuất không).
- Phần bị chặn: cả task 10.
