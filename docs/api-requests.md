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
