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

### 16: Hiệu ứng chuyển động toàn app
Trạng thái: doing (code xong, chờ reviewer và tester)
Phụ thuộc: không có

**Tài liệu cần đọc**: `docs/DESIGN.md` mục 5, 8, 11
**Endpoint**: không có
**Phạm vi**: thêm dev dependency `tw-animate-css` (chủ dự án yêu cầu); utility `stagger`, `pop-in` trong `styles/tokens.css` và các component dùng chúng
**Khác biệt được phép so với prototype**: nội dung hiện dần trong 300ms thay cho 150ms ở mục 8; card nhấc lên 2px khi hover, không shadow
**Ngoài phạm vi**: bảng kanban (task 15), hiệu ứng khi đóng dialog và menu

**Tiêu chí xong**
- [ ] Trang, lưới card và dòng bảng hiện dần; menu, dialog, thông báo có hiệu ứng khi mở.
- [ ] Không có thanh cuộn ngang hay chớp thanh cuộn ở 1280px và 390px.
- [ ] Bật "giảm chuyển động" của hệ điều hành thì không còn hiệu ứng.
