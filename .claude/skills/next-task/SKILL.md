---
name: next-task
description: Làm task frontend số nhỏ nhất chưa xong trong tasks/, qua coder, reviewer, tester, rồi cập nhật STATE.md và dừng.
disable-model-invocation: true
---

Làm đúng một task rồi dừng. Bạn điều phối; không tự viết code trong `frontend/`.

## 1. Chọn task
- Đọc `docs/STATE.md` và dòng `Trạng thái:` của mọi file `tasks/NN-*.md`.
- Lấy số nhỏ nhất khác `done`. Không nhảy qua task `blocked`: báo lý do và dừng.
- Task trong `Phụ thuộc:` chưa `done`: báo và dừng.
- Task đang `doing`: đọc STATE.md và code hiện có để làm tiếp.
- Hết task: báo và dừng.
- Đặt `Trạng thái: doing` và ghi vào mục "Hiện tại" của STATE.md.

## 2. Chạy lần lượt
Gọi từng agent bằng tool Agent và **chờ kết quả** rồi mới sang bước sau; không chạy song song. Mỗi lần gọi, đưa đường dẫn file task và báo cáo của bước trước.
1. `coder`: làm task.
2. `reviewer`: rà các file coder đã đổi. FAIL thì sang mục 3.
3. `tester`: chỉ chạy khi reviewer PASS. FAIL thì sang mục 3.

## 3. Vòng sửa
- Một vòng: gửi các lỗi phải sửa cho `coder`, rồi chạy lại từ `reviewer`.
- Tối đa **2 vòng cho cả task**, tính chung lỗi của reviewer và tester.
- Sau 2 vòng vẫn FAIL: giữ `doing`, chuyển tới mục 4 và báo các lỗi còn lại.
- `BLOCKED` hoặc thiếu API: đặt `Trạng thái: blocked`, kiểm tra đã có mục trong `docs/api-requests.md` nếu do API, rồi sang mục 4. Không tính là vòng sửa.

## 4. Cập nhật và dừng
- Chỉ đặt `Trạng thái: done` khi reviewer và tester đều PASS.
- Cập nhật "Hiện tại" và thêm một dòng nhật ký trong `docs/STATE.md`.
- Báo chủ dự án: kết quả, file đã đổi, số vòng sửa, lỗi còn lại, yêu cầu API mới, điều cần quyết định.
- Task `done`: commit theo quy tắc "Commit theo task" trong `CLAUDE.md`. Chưa `done` thì không commit.
- **Dừng và chờ.** Không sang task tiếp theo, không push.
