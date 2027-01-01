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
Contract đủ các quyết định dưới đây đã nằm trong `api/openapi.yaml` (2026-12-31).

### AR-01: Giữ `return_to` khi đăng nhập Google thất bại
- Trạng thái: đã nhận
- Task: 02
- Cần gì: `GET /api/v1/auth/google/callback` khi thất bại chuyển về `/login` kèm cả `return_to` đã nhận ở `/auth/google/start`.
- Vì sao: contract hiện chỉ trả `/login?error=<mã>`. Người dùng huỷ Google rồi đăng nhập bằng email sẽ về `/` thay vì trang cũ (DESIGN.md mục 8, phiên hết hạn).
- Đề xuất: `Location: /login?error=google_cancelled&return_to=%2Fcompanies%3Fpage%3D2`; bỏ `return_to` nếu là `/`.
- Phần bị chặn: không. Frontend đã đọc `return_to` cùng `error`, backend thêm là chạy.
- Quyết định (2026-12-31): theo đề xuất.

### AR-02: Lỗi ở `google/start` phải chuyển về trang đăng nhập
- Trạng thái: đã nhận
- Task: 02
- Cần gì: `GET /api/v1/auth/google/start` khi lỗi trả 302 về `/login`, thay cho 422 và 500 dạng JSON.
- Vì sao: contract yêu cầu mở endpoint này bằng điều hướng cả trang, nên người dùng sẽ thấy JSON thô và app không hiện được thông báo lỗi (DESIGN.md mục 8, trạng thái lỗi).
- Đề xuất: `Location: /login?error=google_failed`. `400` của `/auth/google/callback` cũng do trình duyệt mở trực tiếp, nên xử lý giống vậy.
- Phần bị chặn: không. Frontend đã có thông báo cho `google_failed`.
- Quyết định (2026-12-31): theo đề xuất. Mọi lỗi của `google/start` và `google/callback` đều chuyển trang, không trả JSON. `return_to` không hợp lệ thì dùng `/`.

### AR-03: Thứ tự ổn định khi trùng giá trị sắp xếp
- Trạng thái: đã nhận
- Task: 03
- Cần gì: `GET /api/v1/companies` quy định thứ tự phụ khi nhiều công ty trùng giá trị `sort`.
- Vì sao: `sort=industry` có nhiều giá trị trùng. Thứ tự không ổn định làm một công ty lặp ở hai trang hoặc không hiện ở trang nào (task 03, chế độ Phân loại); frontend không tự sửa được.
- Đề xuất: mọi `sort` có `id` làm khoá phụ cuối; riêng `industry` thêm `name` trước `id`.
- Phần bị chặn: không.
- Quyết định (2026-12-31): theo đề xuất.

### AR-04: Vị trí công ty không có lĩnh vực khi `sort=industry`
- Trạng thái: đã nhận
- Task: 03
- Cần gì: quy định `industry` null đứng đầu hay cuối.
- Vì sao: quyết định nhóm "Chưa phân loại" nằm ở đâu. Frontend giữ đúng thứ tự API trả về.
- Đề xuất: luôn ở cuối.
- Phần bị chặn: không.
- Quyết định (2026-12-31): luôn ở cuối, cả `industry` và `-industry`.

### AR-05: Xem và sửa hồ sơ cá nhân
- Trạng thái: đã nhận
- Task: 05
- Cần gì: `PATCH /api/v1/me`; `User` có thêm số điện thoại, đường dẫn hồ sơ và `version`.
- Vì sao: contract chỉ có `GET /api/v1/me` với họ tên và email (FEATURE.md mục 2.3).
- Đề xuất: `phone` (null, tối đa 20 ký tự), `portfolio_url` (null, chỉ http/https, tối đa 2048), `version`. `PATCH` nhận `version` và các field cần đổi, trả `User`; lỗi 401, 409 `version_conflict`, 422. Không cho đổi email.
- Phần bị chặn: cả task 05.
- Quyết định (2026-12-31): theo đề xuất.

### AR-06: Liên kết và huỷ liên kết Google
- Trạng thái: đã nhận
- Task: 06
- Cần gì: biết tài khoản có những cách đăng nhập nào; bắt đầu liên kết khi đang đăng nhập; huỷ liên kết.
- Vì sao: FEATURE.md mục 2.2. `google/start` hiện chỉ để đăng nhập, và là điều hướng cả trang nên không gửi được Bearer.
- Đề xuất: `User` có `has_password` và `google_email` (null khi chưa liên kết). `POST /api/v1/me/google/link` (có Bearer) trả `{ "authorize_url": "…" }` để frontend điều hướng; xong thì quay về `/settings?google=linked` hoặc `/settings?error=<mã>`, có mã riêng khi Google đó thuộc tài khoản khác. `DELETE /api/v1/me/google` trả 204; 409 `last_sign_in_method` khi đó là cách đăng nhập duy nhất.
- Phần bị chặn: cả task 06.
- Quyết định (2026-12-31): theo đề xuất. Mã khi Google thuộc tài khoản khác là `google_in_use`; đã liên kết rồi thì `google_already_linked`.

### AR-07: Cơ hội việc làm
- Trạng thái: đã nhận
- Task: 07
- Cần gì: danh sách, tạo, xem, sửa, lưu trữ cơ hội; enum trạng thái cơ hội.
- Vì sao: FEATURE.md mục 5. Prototype có "Quan tâm", "Đã ứng tuyển", "Hết hạn"; FEATURE.md còn có "không còn quan tâm".
- Đề xuất: đường dẫn `/api/v1/jobs` cùng kiểu với companies (`version`, `archive`, `Pagination`, thứ tự ổn định như AR-03). Field: `title`, `company` (`id`, `name`), `location`, `url`, `description`, `salary` (chữ, null), `deadline` (`date`, null), `status`. Enum: `interested`, `applied`, `expired`, `not_interested`. Lọc: `q`, `company_id`, `location`, `status`, `sort`, `page`, `page_size`.
- Cần chốt: `applied` do backend tự đặt khi có hồ sơ hay người dùng tự chọn; `expired` tự đặt theo `deadline` hay tự chọn; danh sách địa điểm cho bộ lọc lấy từ đâu.
- Phần bị chặn: cả task 07, kéo theo 08 đến 10.
- Quyết định (2026-12-31): có thêm `employment_type` (`internship`, `full_time`, `part_time`, `contract`, `other`, null) và `source` (chữ tự do, null), lọc được cả hai.
  - `applied`: backend tự đặt khi có hồ sơ khác `preparing`. `expired`: tự hiện khi quá `deadline`, người dùng cũng tự chọn được. Cả hai tính khi đọc, không cần job chạy nền.
  - `GET /api/v1/jobs/filters` trả địa điểm và nguồn đã nhập, dùng cho bộ lọc và gợi ý khi gõ.
  - Khi lưu cơ hội, gõ được tên công ty mới; trùng tên công ty đang có thì dùng lại.
  - Tìm kiếm không phân biệt dấu, cho cả công ty, cơ hội và hồ sơ.

### AR-08: Danh sách và tạo hồ sơ ứng tuyển
- Trạng thái: đã nhận
- Task: 08
- Cần gì: `GET` và `POST /api/v1/applications`.
- Vì sao: FEATURE.md mục 6.1, 6.2, 6.4. Contract mới có enum `ApplicationStatus`. Bảng kanban gọi danh sách một lần cho mỗi trạng thái (7 request) và lấy số đếm từ `total_items`; khi kéo thẻ phải biết ngay cột nào được nhận, nên từng hồ sơ trong danh sách cần `allowed_transitions` và `version`.
- Đề xuất: field `job` (`id`, `title`, `salary`), `company` (`id`, `name`, `location`), `status`, `applied_on` (`date`, null), `url`, `cv_version`, `documents`, `allowed_transitions` (`ApplicationStatus[]`), `version`, `created_at`, `updated_at`. `POST` nhận `status` ban đầu, mặc định `preparing`. Lọc: `q`, `status`, `company_id`, `applied_from`, `applied_to`, `sort` (`created_at`, `applied_on`, `updated_at`), `page`, `page_size`.
- Cần chốt: khi "nhập thông tin mới" thì `POST` nhận kèm cơ hội và công ty mới trong một transaction, hay frontend phải tạo lần lượt (có thể dở dang nếu lỗi giữa chừng; nên chọn cách đầu); một cơ hội có được nhiều hồ sơ không; tạo hồ sơ với trạng thái ban đầu nào thì được (đề xuất cả bảy: nút thêm có ở mọi cột, và người dùng có thể nhập lại hồ sơ đã nộp từ trước).
- Phần bị chặn: cả task 08, kéo theo 09, 10 và 12.
- Quyết định (2026-12-31): một `POST` tạo công ty, cơ hội và hồ sơ trong một transaction.
  - Một cơ hội được có nhiều hồ sơ (ứng tuyển lại); frontend cảnh báo dựa vào `application_count`, không chặn.
  - Trạng thái ban đầu chọn được cả bảy. `applied` mà không gửi `applied_on` thì đặt là hôm nay.
  - Thêm bộ lọc `job_id` để mở các hồ sơ đã có của một cơ hội.

### AR-09: Chi tiết hồ sơ, đổi trạng thái, lịch sử và ghi chú
- Trạng thái: đã nhận
- Task: 09, 12
- Cần gì: xem, sửa, lưu trữ một hồ sơ; đổi trạng thái; lịch sử; thêm, sửa, xoá ghi chú.
- Vì sao: FEATURE.md mục 6.2, 6.3. DESIGN.md mục 8: chỉ cho chọn các bước chuyển backend cho phép, nên frontend cần nhận danh sách đó.
- Đề xuất: `GET`, `PATCH /api/v1/applications/{id}` và `POST …/archive`; chi tiết có `allowed_transitions: ApplicationStatus[]`. `POST …/status` nhận `version`, `status`; 409 `version_conflict`, 409 `invalid_transition`. `GET …/events` trả `from_status`, `to_status`, `created_at`. `GET`, `POST …/notes`; `PATCH`, `DELETE …/notes/{note_id}`.
- Cần chốt: luật chuyển trạng thái, gồm có cho chuyển ngược không (đề xuất có, ví dụ `interview` về `reviewing`, và mở lại được `rejected`, `withdrawn`: kéo thả dễ thả nhầm cột, chỉ cho đi tới thì không sửa lại được; lịch sử vẫn ghi đủ từng lần chuyển).
- Phần bị chặn: cả task 09 và 12, kéo theo 10.
- Quyết định (2026-12-31): chuyển được giữa mọi trạng thái, kể cả quay lại. Hồ sơ đã lưu trữ thì `allowed_transitions` rỗng.
  - Chuyển sang `applied` khi `applied_on` còn null thì đặt là hôm nay.
  - Giữ `allowed_transitions` và `invalid_transition` để Release 3 tuỳ chỉnh quy trình mà frontend không phải đổi.

### AR-10: Số liệu trang tổng quan
- Trạng thái: đã nhận
- Task: 10
- Cần gì: một endpoint trả các số đếm.
- Vì sao: FEATURE.md mục 3. Danh sách có phân trang nên frontend không tự đếm được.
- Đề xuất: `GET /api/v1/dashboard` trả `tracked_jobs`, `tracked_jobs_this_week`, `applications_total`, `companies_applied`, `applications_by_status` (đủ bảy trạng thái).
- Cần chốt: "đang chờ phản hồi" gồm những trạng thái nào (đề xuất `applied` và `reviewing`); hồ sơ `preparing` có tính là đã ứng tuyển không (đề xuất không).
- Phần bị chặn: cả task 10.
- Quyết định (2026-12-31): `applied` và `reviewing` là đang chờ phản hồi; `preparing` không tính là đã ứng tuyển. Tuần bắt đầu từ thứ Hai theo Asia/Ho_Chi_Minh. Không tính bản ghi đã lưu trữ. Field: xem `Dashboard` trong contract đề xuất.

### AR-11: Khôi phục mục đã lưu trữ
- Trạng thái: đã nhận
- Task: 14, 07, 09
- Cần gì: `POST /api/v1/companies/{company_id}/restore`, `POST /api/v1/jobs/{job_id}/restore`, `POST /api/v1/applications/{application_id}/restore`.
- Vì sao: contract có lưu trữ nhưng không có đường ngược lại, nên bấm nhầm thì không lấy lại được (FEATURE.md mục 12).
- Đề xuất: trả bản ghi với `archived_at` null; gọi lại vẫn trả 200; lỗi 401, 404.
- Phần bị chặn: cả task 14; phần khôi phục của task 07 và 09.
- Quyết định (2026-12-31): theo đề xuất. Chỉ khôi phục đúng mục đã chọn, giữ nguyên trạng thái, ghi chú và lịch sử.

### AR-12: Liên kết và huỷ Google có tăng `version` của `User` không
- Trạng thái: đã nhận
- Task: 06
- Cần gì: contract nói rõ `version` của `User` có đổi khi liên kết hoặc huỷ liên kết Google không.
- Vì sao: form hồ sơ giữ `version` lúc tải. Nếu huỷ liên kết làm tăng `version`, lần lưu hồ sơ ngay sau đó gặp 409 dù không ai sửa hồ sơ (FEATURE.md mục 2.2, 2.3).
- Đề xuất: không tăng; `version` chỉ tăng khi `PATCH /api/v1/me` thành công.
- Phần bị chặn: không. Nếu có tăng, frontend vẫn xử lý được như một 409 thường, chỉ phiền người dùng.
- Quyết định (2026-12-31): không tăng. `version` của `User` chỉ tăng khi `PATCH /api/v1/me` thành công. Contract chưa ghi câu này.

### AR-13: Lưu vị trí thẻ trong cột kanban
- Trạng thái: mở
- Task: 15
- Cần gì: lưu thứ tự hồ sơ trong một trạng thái do người dùng tự đặt, và lấy danh sách theo thứ tự đó.
- Vì sao: FEATURE.md mục 6 (kéo thẻ sang cột khác). Contract chỉ sắp xếp theo ngày, nên vị trí vừa thả mất khi tải lại trang; cột có hơn 100 hồ sơ thì thẻ cũ vừa thả còn có thể nằm ngoài phần đã tải.
- Đề xuất: `POST …/status` nhận thêm `after_id` (uuid hoặc null là đầu cột, không gửi thì đứng đầu cột); gửi đúng trạng thái hiện tại kèm `after_id` là chỉ đổi vị trí, không ghi lịch sử. `GET /api/v1/applications` thêm `sort=position`.
- Cần chốt: `sort=position` có là mặc định của bảng kanban không (đề xuất có); chỉ đổi vị trí thì có tăng `version` không (đề xuất không).
- Phần bị chặn: việc giữ vị trí sau khi tải lại trang, và giữ thẻ vừa đặt trong cột hơn 100 hồ sơ.
