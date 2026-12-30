/** Chỉ nhận đường dẫn trong site; mọi giá trị khác thành `/`. */
export function safeReturnTo(value: string | null) {
  if (!value?.startsWith('/')) return '/'
  // Kiểm tra trên kết quả đã chuẩn hoá: trình duyệt bỏ tab, đổi `\` thành `/` và rút gọn `/./`.
  const base = 'http://app.invalid'
  const url = URL.canParse(value, base) ? new URL(value, base) : undefined
  if (url?.origin !== base || url.pathname.startsWith('//')) return '/'
  return url.pathname + url.search + url.hash
}
