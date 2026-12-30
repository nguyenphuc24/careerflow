# DESIGN.md — NextOffer Web (React)

## 0. Nguồn sự thật
Đặt prototype vào `docs/prototype/` (mỗi màn hình có `screen.png` và `code.html`).
Khi mâu thuẫn: **FEATURE.md** (chức năng) > **DESIGN.md** (giao diện, component) > `screen.png` (bố cục) > `code.html` (chỉ tham khảo class).
Dữ liệu trong prototype là giả, không hard-code vào app.

## 1. Stack
- React + TypeScript + Vite, React Router, Tailwind CSS v4.
- Font: `@fontsource/mulish` (600, 700), `@fontsource/commissioner` (400, 500, 600), `@fontsource/spline-sans-mono` (500).
- Icon: Material Symbols Outlined (package `material-symbols`), 18px trong nav/button, 20px ở header/stat.
- Dialog, dropdown, menu, tabs: Radix UI (có sẵn bàn phím và focus).
- Phiên bản 1 chỉ làm light mode.

## 2. Token (`src/styles/tokens.css`)
```css
@import "tailwindcss";
@theme {
  --color-*: initial;               /* bỏ bảng màu mặc định của Tailwind */
  --color-transparent: transparent;
  --color-white: #FFFFFF;
  --color-primary: #004AC6;
  --color-primary-soft: #EEF2FF;
  --color-on-primary-soft: #1E3A8A;
  --color-canvas: #F8F9FB;
  --color-card: #FFFFFF;
  --color-subtle: #F3F4F6;          /* hover, nav active, nền tab */
  --color-border: #E5E7EB;
  --color-ink: #111827;
  --color-ink-2: #4B5563;
  --color-muted: #6B7280;
  --color-pending: #F59E0B;
  --color-success: #10B981;
  --color-danger: #EF4444;
  --color-info: #3B82F6;
  --color-error: #BA1A1A;           /* chữ lỗi, quá hạn */
  --color-success-soft: #ECFDF5;  --color-on-success-soft: #065F46;
  --color-warning-soft: #FFFBEB;  --color-on-warning-soft: #92400E;
  --color-info-soft: #EFF6FF;     --color-on-info-soft: #1E40AF;
  --color-danger-soft: #FEF2F2;   --color-on-danger-soft: #991B1B;

  --font-heading: "Mulish", sans-serif;
  --font-body: "Commissioner", sans-serif;
  --font-mono: "Spline Sans Mono", monospace;

  --radius-sm: 6px;   /* tab con, checkbox */
  --radius-md: 8px;   /* button, input */
  --radius-lg: 12px;  /* card, table, modal */
}
```

## 3. Typography
| Vai trò | Font | Size/line | Weight |
|---|---|---|---|
| Tiêu đề trang (header) | heading | 20/28 | 600 |
| Tiêu đề card | heading | 16/24 | 600 |
| Tên trong dòng, avatar chữ | heading | 14/20 | 600 |
| Số thống kê | heading | 24/32 | 700 |
| Nội dung, ô bảng | body | 14/20 | 400 |
| Phụ đề, mô tả | body | 13/18 | 400 |
| Nút nhỏ, đầu cột, pill | body | 12/16 | 500 |
| Nhãn nhóm sidebar (IN HOA) | body | 12/16, tracking 0.5px | 600 |
| Tên file CV, giờ | mono | 12/16 | 500 |

Số, ngày, lương luôn dùng `tabular-nums`.

## 4. App shell
- Sidebar 240px, nền card, viền phải. Đầu sidebar cao 64px (logo). Cuối là khối user.
- Nhóm: CHÍNH (Tổng quan) · THEO DÕI (Công ty, Cơ hội việc làm, Hồ sơ ứng tuyển, Quản lý lịch trình) · CÔNG CỤ (Thống kê hành trình, Hồ sơ & Cài đặt).
- Nav item: `px-3 py-2`, gap 12px; active = nền subtle + chữ ink.
- Header 64px, nền card, viền dưới, `px-6`: tiêu đề trái; ô tìm nhanh 256px và chuông phải.
- Main: nền canvas, `p-6`, khoảng cách khối 20px.
- Shell dùng `min-h-screen` (không dùng `min-h-[1024px]` như prototype).
- Responsive: dưới 1024px sidebar thành drawer; bảng cuộn ngang; lưới về 1 cột ở mobile.
- Sidebar và header là **một** layout route dùng chung, không viết lại theo trang.

## 5. Component (`src/components/ui/`)
| Component | Quy cách |
|---|---|
| Button | primary: nền primary, chữ trắng, hover opacity 95%. secondary: nền card, viền, hover subtle. `px-3.5 py-2`, radius md, 12px/500, icon gap 6px |
| Card | nền card, viền 1px, radius lg, padding 20px, **không shadow** |
| Input/Select | viền 1px, radius md, 13px, focus viền + ring 1px primary. Form có label, dòng lỗi màu error |
| SegmentedTabs | khung nền subtle, viền, padding 4px; tab active nền card, radius sm |
| Table | đầu cột 12px muted; dòng ngăn bằng viền; ô `py-3.5 px-3`; hover subtle |
| CompanyCell | avatar chữ tròn 32px + tên + địa điểm |
| StatusPill | pill viền, nền card, chấm 6px + nhãn tiếng Việt |
| StatCard | nhãn + icon trên; số lớn + ghi chú dưới |
| Pagination | Trước / số trang / Sau |
| KanbanColumn | nền subtle, viền, radius lg, padding 12px, rộng tối thiểu 264px, cao tối thiểu 440px; đầu cột: nhãn + số đếm + nút thêm. Đang nhận thẻ: viền primary, nền primary-soft |
| KanbanCard | nền card, viền, radius lg, padding 14px, gap 12px; vị trí, avatar chữ vuông 20px + công ty, ngày ứng tuyển, menu `more_horiz`. Đang kéo: mờ 50% |
| EmptyState, Skeleton, ErrorState | icon, một câu, một nút hành động |
| Dialog, Toast | shadow chỉ dùng cho lớp nổi |

Avatar chữ: chọn 1 trong 5 cặp màu soft theo hash của company id.

## 6. Trạng thái (một nguồn duy nhất: `src/lib/status.ts`)
| Giá trị API (đề xuất, phải khớp backend) | Nhãn | Chấm |
|---|---|---|
| preparing | Chuẩn bị ứng tuyển | muted |
| applied | Đã ứng tuyển | info |
| reviewing | Đang xem xét | pending |
| interview | Phỏng vấn | success |
| offer | Nhận đề nghị | success |
| rejected | Bị từ chối | danger |
| withdrawn | Đã rút hồ sơ | muted |

## 7. Màn hình
| Route | Prototype (thư mục) | Đợt |
|---|---|---|
| /login | login | MVP |
| / | dashboard | MVP |
| /companies | companies | MVP |
| /jobs | jobs | MVP |
| /applications | applications | MVP |
| /settings | settings | MVP |
| /schedule | schedule | Release 2 |
| /stats | stats | Release 2 |

Phần MVP của dashboard chưa gồm phỏng vấn và công việc (Release 2): ẩn hai khối đó.

`/applications` mở mặc định ở chế độ Phân loại (bảng kanban, `screen.png`); khung chi tiết ở `screen-detail.png`. Khác prototype:
- Đủ bảy cột theo thứ tự và nhãn ở mục 6. Cột "Đã lưu" của prototype chính là `preparing`, nhãn "Chuẩn bị ứng tuyển".
- Ẩn phần Release 2: nút "Thêm lịch phỏng vấn", thông tin vòng phỏng vấn trên thẻ, tab "Công việc".
- Bỏ tab "Liên hệ" vì không có trong FEATURE.md. Nút "Xóa" là "Lưu trữ".

## 8. Hành vi bắt buộc
- Mỗi màn hình có đủ: loading, rỗng, lỗi, có dữ liệu. Prototype chỉ vẽ trạng thái có dữ liệu.
- Nút submit khóa khi đang gửi. Xóa/lưu trữ phải xác nhận.
- Filter, sort, trang nằm trên URL.
- Phiên hết hạn: về /login, sau đó quay lại trang cũ.
- Lỗi 409 (dữ liệu đã đổi): báo và tải lại.
- Trạng thái chỉ cho chọn các bước chuyển backend cho phép.
- Kéo thả trên bảng kanban: dùng sự kiện kéo thả có sẵn của trình duyệt, không thêm thư viện. Chỉ cột được phép mới nhận thẻ. Thẻ sang cột mới ngay khi thả; backend từ chối thì về cột cũ kèm thông báo.
- Mọi thao tác kéo phải có cách làm tương đương bằng bàn phím và cảm ứng: menu "Chuyển sang" trên thẻ.
- Chuyển động 150ms ease-out. Có focus ring; nút chỉ có icon phải có `aria-label`.

## 9. Giọng văn
Tiếng Việt, rõ ràng, sentence case. Nút là động từ cụ thể ("Lưu cơ hội", "Tạo hồ sơ ứng tuyển"). Ngày: `16 Th03 2025` qua một hàm format duy nhất.

## 10. Cấm
- Hex trực tiếp, class màu mặc định Tailwind, backdrop-blur, gradient tím-xanh, card lồng quá 2 cấp.
- Gọi `fetch` trong component (đi qua `src/api/`).
- Tự thêm tính năng không có trong FEATURE.md.

## 11. Định nghĩa hoàn thành cho một màn hình
1. Chạy `tsc` và lint không lỗi.
2. Chụp ở 1280×1024, so với `screen.png`, liệt kê và sửa khác biệt.
3. Kiểm tra ở 390px.
4. Đủ 4 trạng thái ở mục 8.
