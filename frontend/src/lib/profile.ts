import type { ProfileInput } from '../api/me'
import { lengthErrors, normalizeHttpUrl, readText } from './form'

/** Tên field, nhãn và độ dài tối đa theo UserUpdate trong contract. */
export const profileFields = {
  full_name: { label: 'Họ và tên', max: 100 },
  phone: { label: 'Số điện thoại', max: 20 },
  portfolio_url: { label: 'Đường dẫn Portfolio / LinkedIn', max: 2048 },
}
export type ProfileField = keyof typeof profileFields

/** Đổi dữ liệu form thành body của contract, kèm lỗi theo field. */
export function parseProfileForm(form: FormData) {
  const url = readText(form, 'portfolio_url')
  const body: ProfileInput = {
    full_name: readText(form, 'full_name') ?? '',
    phone: readText(form, 'phone'),
    portfolio_url: url && (normalizeHttpUrl(url) ?? url),
  }
  const errors = lengthErrors(profileFields, body)
  if (!body.full_name) errors.full_name = 'Nhập họ và tên.'
  if (url && !normalizeHttpUrl(url)) {
    errors.portfolio_url ??= 'Đường dẫn cần là địa chỉ đầy đủ, ví dụ https://linkedin.com/in/ban.'
  }
  return { body, errors }
}
