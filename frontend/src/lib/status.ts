import type { ApplicationStatus } from '../api/applications'

/** Nhãn và màu chấm của trạng thái hồ sơ, theo thứ tự ở DESIGN.md mục 6. */
export const applicationStatuses: Record<ApplicationStatus, { label: string; dot: string }> = {
  preparing: { label: 'Chuẩn bị ứng tuyển', dot: 'bg-muted' },
  applied: { label: 'Đã ứng tuyển', dot: 'bg-info' },
  reviewing: { label: 'Đang xem xét', dot: 'bg-pending' },
  interview: { label: 'Phỏng vấn', dot: 'bg-success' },
  offer: { label: 'Nhận đề nghị', dot: 'bg-success' },
  rejected: { label: 'Bị từ chối', dot: 'bg-danger' },
  withdrawn: { label: 'Đã rút hồ sơ', dot: 'bg-muted' },
}
