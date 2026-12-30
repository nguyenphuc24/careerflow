---
name: next-task
description: Làm hết các task của lượt này trong tasks/TODO.md, từng task qua coder, reviewer, tester, rồi commit chung một lần và dừng.
disable-model-invocation: true
---

Làm hết mục "Lượt này" rồi dừng. Bạn điều phối; không tự viết code trong `frontend/`.

## 1. Chọn task
- Đọc `docs/STATE.md` và `tasks/TODO.md`.
- "Lượt này" trống:
  - `frontend/` còn thay đổi chưa commit của lượt vừa xong: làm mục 5.
  - Không còn: với task `blocked` ở "Lượt sau", xem `api/openapi.yaml` đã có đủ thứ nó cần chưa; đủ thì đổi thành `todo`. Chuyển lên "Lượt này" các task `todo` có mọi phụ thuộc nằm trong `tasks/DONE.md` hoặc cùng được chuyển lên. Không có task nào chuyển được thì báo đang chờ gì và dừng.
- Lấy số nhỏ nhất trong "Lượt này". Không nhảy qua task `blocked`, hay task có `Phụ thuộc:` chưa nằm trong `tasks/DONE.md`: báo lý do và dừng.
- Task đang `doing`: đọc STATE.md và code hiện có để làm tiếp.
- Đặt `Trạng thái: doing` và ghi vào mục "Hiện tại" của STATE.md.

## 2. Chạy lần lượt
Gọi từng agent bằng tool Agent và **chờ kết quả** rồi mới sang bước sau; không chạy song song. Mỗi lần gọi, đưa số task (chi tiết ở `tasks/TODO.md`) và báo cáo của bước trước.
1. `coder`: làm task.
2. `reviewer`: rà các file coder đã đổi. FAIL thì sang mục 3.
3. `tester`: chỉ chạy khi reviewer PASS. FAIL thì sang mục 3.

## 3. Vòng sửa
- Một vòng: gửi các lỗi phải sửa cho `coder`, rồi chạy lại từ `reviewer`.
- Tối đa **2 vòng cho mỗi task**, tính chung lỗi của reviewer và tester.
- Sau 2 vòng vẫn FAIL: giữ `doing`, dừng lượt và báo các lỗi còn lại.
- `BLOCKED` hoặc thiếu API: đặt `Trạng thái: blocked`, ghi "Bị chặn bởi" trong STATE.md, kiểm tra đã có mục trong `docs/api-requests.md` nếu do API, rồi dừng lượt và báo. Không tính là vòng sửa.
- Lượt dừng giữa chừng thì không commit. Chủ dự án quyết định sửa tiếp, hay chuyển task đó sang "Lượt sau" để commit phần đã xong.

## 4. Xong một task
- Chỉ khi reviewer và tester đều PASS: thêm một dòng vào `tasks/DONE.md` (kèm khác biệt prototype chờ xác nhận nếu có), xoá mục của task khỏi `tasks/TODO.md`, cập nhật "Hiện tại" trong STATE.md.
- Chưa commit. Quay lại mục 1 nếu "Lượt này" còn task.
- Task mới phát sinh trong lúc làm thì ghi vào "Lượt sau", không làm trong lượt này.

## 5. Hết lượt
- Commit theo quy tắc "Commit theo lượt" trong `CLAUDE.md`.
- Báo chủ dự án: kết quả từng task, số vòng sửa, lỗi còn lại, yêu cầu API mới, điều cần quyết định.
- **Dừng và chờ.** Không chạy "Lượt sau", không push.
