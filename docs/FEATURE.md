# Feature Specification — NextOffer

> Tài liệu mô tả các chức năng của NextOffer từ góc nhìn người dùng cuối.  
> Chỉ tập trung vào việc người dùng có thể làm gì và trải nghiệm mong muốn; không mô tả công nghệ, kiến trúc hay cách triển khai.

## 1. Tổng quan sản phẩm

NextOffer giúp người dùng tổ chức và theo dõi quá trình tìm kiếm cơ hội thực tập, việc làm và phát triển sự nghiệp. Người dùng có thể lưu các cơ hội quan tâm, quản lý hồ sơ ứng tuyển, theo dõi tiến trình tuyển dụng, chuẩn bị cho phỏng vấn và xem lại hành trình tìm việc của mình.

## 2. Tài khoản cá nhân

### 2.1. Đăng ký tài khoản
- Người dùng có thể tạo tài khoản mới để bắt đầu sử dụng NextOffer.
- Người dùng cung cấp các thông tin cần thiết để đăng ký.
- Hệ thống thông báo khi thông tin đăng ký chưa hợp lệ hoặc tài khoản đã tồn tại.

### 2.2. Đăng nhập và đăng xuất
- Người dùng có thể đăng nhập để truy cập không gian cá nhân.
- Người dùng có thể đăng xuất khi không còn sử dụng thiết bị hiện tại.
- Người dùng có thể đăng ký và đăng nhập bằng tài khoản Google, không cần tạo mật khẩu riêng.
- Người dùng đã có tài khoản có thể liên kết hoặc hủy liên kết tài khoản Google, miễn là vẫn còn ít nhất một cách đăng nhập.

### 2.3. Quản lý hồ sơ cá nhân
- Người dùng có thể xem và cập nhật thông tin cá nhân.
- Người dùng có thể bổ sung thông tin liên hệ, đường dẫn hồ sơ nghề nghiệp hoặc portfolio.
- Người dùng có thể thay đổi thông tin tài khoản khi cần.

## 3. Trang tổng quan

- Người dùng có thể xem nhanh tình hình tìm việc của mình.
- Trang tổng quan hiển thị số lượng cơ hội đang theo dõi và hồ sơ đã ứng tuyển.
- Người dùng có thể xem các hồ sơ đang chờ phản hồi hoặc đang ở những vòng tuyển dụng tiếp theo.
- Người dùng có thể xem các buổi phỏng vấn và công việc cần thực hiện sắp tới.
- Người dùng có thể truy cập nhanh những hồ sơ hoặc nhiệm vụ gần đây.

## 4. Quản lý công ty

- Người dùng có thể lưu thông tin những công ty mình quan tâm.
- Người dùng có thể xem danh sách công ty đã lưu.
- Người dùng có thể xem và cập nhật thông tin của một công ty.
- Người dùng có thể ghi chú về công ty, chẳng hạn lĩnh vực hoạt động, thông tin liên hệ hoặc những điều cần tìm hiểu.
- Người dùng có thể xem các cơ hội việc làm và hồ sơ ứng tuyển có liên quan đến một công ty.

## 5. Quản lý cơ hội việc làm

### 5.1. Lưu cơ hội
- Người dùng có thể lưu một cơ hội thực tập hoặc việc làm mà mình tìm thấy.
- Người dùng có thể ghi lại tên vị trí, công ty, địa điểm, đường dẫn tin tuyển dụng và những thông tin liên quan.
- Người dùng có thể lưu mô tả công việc hoặc các yêu cầu quan trọng để xem lại sau.

### 5.2. Theo dõi cơ hội
- Người dùng có thể xem danh sách các cơ hội đã lưu.
- Người dùng có thể cập nhật thông tin khi tin tuyển dụng thay đổi.
- Người dùng có thể đánh dấu cơ hội không còn quan tâm hoặc đã hết hạn.
- Người dùng có thể tìm kiếm và lọc cơ hội theo các tiêu chí như công ty, vị trí, địa điểm hoặc trạng thái theo dõi.

## 6. Quản lý hồ sơ ứng tuyển

### 6.1. Tạo hồ sơ ứng tuyển
- Người dùng có thể tạo hồ sơ ứng tuyển từ một cơ hội đã lưu hoặc nhập thông tin mới.
- Người dùng có thể ghi lại ngày ứng tuyển, vị trí, công ty và đường dẫn liên quan.
- Người dùng có thể ghi chú phiên bản CV, thư ứng tuyển hoặc tài liệu đã sử dụng.

### 6.2. Theo dõi tiến trình ứng tuyển
- Người dùng có thể cập nhật trạng thái của từng hồ sơ theo tiến trình tuyển dụng.
- Các trạng thái có thể bao gồm: chuẩn bị ứng tuyển, đã ứng tuyển, đang xem xét, phỏng vấn, nhận đề nghị, bị từ chối hoặc đã rút hồ sơ.
- Người dùng có thể xem trạng thái hiện tại của từng hồ sơ.
- Người dùng có thể xem hồ sơ dạng bảng, mỗi trạng thái một cột, và kéo thẻ hồ sơ sang cột khác để đổi trạng thái.
- Người dùng có thể xem lại các lần thay đổi trạng thái trước đó.

### 6.3. Ghi chú hồ sơ
- Người dùng có thể lưu ghi chú riêng cho từng hồ sơ ứng tuyển.
- Người dùng có thể ghi lại nội dung trao đổi, phản hồi từ nhà tuyển dụng hoặc việc cần chuẩn bị tiếp theo.
- Người dùng có thể chỉnh sửa hoặc xóa ghi chú của mình.

### 6.4. Tìm kiếm và sắp xếp
- Người dùng có thể tìm hồ sơ theo tên công ty hoặc vị trí.
- Người dùng có thể lọc hồ sơ theo trạng thái, khoảng thời gian hoặc công ty.
- Người dùng có thể sắp xếp hồ sơ theo ngày tạo, ngày ứng tuyển hoặc lần cập nhật gần nhất.

## 7. Quản lý lịch phỏng vấn

- Người dùng có thể tạo lịch phỏng vấn gắn với một hồ sơ ứng tuyển.
- Người dùng có thể ghi lại thời gian, hình thức, địa điểm hoặc đường dẫn tham gia phỏng vấn.
- Người dùng có thể ghi chú người liên hệ và những nội dung cần chuẩn bị.
- Người dùng có thể thay đổi hoặc hủy lịch khi kế hoạch thay đổi.
- Người dùng có thể xem danh sách các buổi phỏng vấn sắp tới và những buổi đã diễn ra.
- Người dùng có thể xem các lịch phỏng vấn theo ngày hoặc theo tuần.

## 8. Công việc và lời nhắc

- Người dùng có thể tạo công việc cần thực hiện liên quan đến quá trình tìm việc.
- Người dùng có thể đặt thời hạn hoàn thành cho từng công việc.
- Người dùng có thể liên kết công việc với một công ty hoặc hồ sơ ứng tuyển.
- Người dùng có thể đánh dấu công việc đã hoàn thành.
- Người dùng có thể chỉnh sửa, xóa hoặc thay đổi thời hạn công việc.
- Người dùng có thể xem các công việc sắp đến hạn, quá hạn và đã hoàn thành.
- Người dùng có thể nhận lời nhắc cho những mốc quan trọng mà mình đã thiết lập.

Ví dụ công việc:
- Hoàn thiện CV cho một vị trí.
- Tìm hiểu về công ty trước buổi phỏng vấn.
- Gửi email hỏi thăm kết quả ứng tuyển.
- Chuẩn bị câu trả lời cho vòng phỏng vấn tiếp theo.

## 9. Thông báo

- Người dùng có thể xem các thông báo liên quan đến hoạt động trong NextOffer.
- Người dùng có thể nhận nhắc nhở về lịch phỏng vấn hoặc công việc sắp đến hạn.
- Người dùng có thể đánh dấu một thông báo là đã đọc.
- Người dùng có thể xem lại những thông báo trước đó.
- Người dùng có thể điều chỉnh những loại lời nhắc mình muốn nhận.

## 10. Thống kê và nhìn lại hành trình tìm việc

- Người dùng có thể xem tổng quan số lượng hồ sơ đã ứng tuyển.
- Người dùng có thể xem số hồ sơ theo từng trạng thái.
- Người dùng có thể xem số lượng buổi phỏng vấn đã lên lịch hoặc đã tham gia.
- Người dùng có thể theo dõi hoạt động ứng tuyển theo từng khoảng thời gian.
- Người dùng có thể xem lại lịch sử tìm việc để nhận biết tiến độ và những giai đoạn cần cải thiện.

## 11. Tìm kiếm và điều hướng

- Người dùng có thể tìm nhanh công ty, cơ hội việc làm hoặc hồ sơ ứng tuyển.
- Người dùng có thể lọc danh sách theo những tiêu chí phù hợp với từng loại thông tin.
- Người dùng có thể chuyển nhanh từ một công ty đến các cơ hội và hồ sơ liên quan.
- Người dùng có thể xem chi tiết một mục và quay lại danh sách mà không mất ngữ cảnh đang theo dõi.

## 12. Quyền riêng tư và quyền kiểm soát dữ liệu

- Người dùng chỉ có thể xem và quản lý thông tin thuộc không gian cá nhân của mình.
- Người dùng có thể cập nhật thông tin cá nhân và nội dung do mình tạo.
- Người dùng có thể xóa những dữ liệu cá nhân không còn cần thiết theo các quy định của sản phẩm.
- Người dùng được thông báo rõ khi một thao tác có thể ảnh hưởng đến dữ liệu đã lưu.

## 13. Phạm vi phát triển đề xuất

### MVP — Phiên bản đầu tiên
Tập trung vào hành trình tìm việc cốt lõi:
- Đăng ký, đăng nhập, đăng xuất.
- Đăng nhập bằng Google.
- Quản lý hồ sơ cá nhân cơ bản.
- Quản lý công ty.
- Lưu và quản lý cơ hội việc làm.
- Tạo và theo dõi hồ sơ ứng tuyển.
- Cập nhật trạng thái và xem lịch sử trạng thái.
- Ghi chú cho hồ sơ.
- Trang tổng quan cơ bản.
- Tìm kiếm, lọc và sắp xếp danh sách.

### Release 2 — Quản lý quy trình cá nhân
- Quản lý lịch phỏng vấn.
- Quản lý công việc và thời hạn.
- Lời nhắc và trung tâm thông báo.
- Thống kê hành trình tìm việc.
- Tìm kiếm và điều hướng liên kết giữa các mục thuận tiện hơn.

### Tiện ích trình duyệt (sau MVP)
#### Lưu tin tuyển dụng
- Khi đang xem một tin trên trang tuyển dụng, người dùng có thể bấm vào tiện ích để thêm tin đó vào NextOffer.
- Tiện ích điền sẵn những thông tin đọc được; người dùng kiểm tra và sửa trước khi lưu.
- Người dùng được báo khi tin đã được lưu trước đó.

#### Thêm email vào hồ sơ
- Khi đang đọc một email trên Gmail bản web, người dùng có thể thêm nội dung email vào một hồ sơ ứng tuyển.
- Người dùng chọn hồ sơ và, nếu muốn, đổi trạng thái của hồ sơ đó.
- Tiện ích chỉ lấy nội dung khi người dùng chủ động bấm.

### Release 3 — Trải nghiệm nâng cao
- Tùy chỉnh loại trạng thái ứng tuyển hoặc quy trình theo dõi.
- Tùy chỉnh cách hiển thị và sắp xếp thông tin.
- Bộ lọc nâng cao và báo cáo theo khoảng thời gian.
- Quản lý các tùy chọn thông báo chi tiết hơn.
- Xuất dữ liệu hành trình tìm việc để người dùng lưu trữ.

## 14. Ngoài phạm vi phiên bản đầu

Những chức năng sau không thuộc phạm vi MVP và chỉ nên cân nhắc khi sản phẩm cốt lõi đã ổn định:
- Tự động thu thập tin tuyển dụng từ các website bên ngoài (tiện ích trình duyệt chỉ lưu tin khi người dùng chủ động bấm).
- Tự động đọc hộp thư hoặc tự đổi trạng thái hồ sơ mà không có người dùng xác nhận.
- Tự động nộp hồ sơ thay người dùng.
- Mạng xã hội hoặc cộng đồng chia sẻ việc làm.
- Chat trực tiếp với nhà tuyển dụng.
- Đánh giá hoặc xếp hạng công ty bởi cộng đồng.
- Gợi ý việc làm bằng AI.
- Tích hợp sâu với các nền tảng tuyển dụng bên thứ ba.

---

**Nguyên tắc sản phẩm:** NextOffer là công cụ giúp mỗi người tự tổ chức và theo dõi hành trình tìm việc của mình. Các chức năng nên ưu tiên sự rõ ràng, dễ sử dụng và khả năng kiểm soát thông tin cá nhân.
"""