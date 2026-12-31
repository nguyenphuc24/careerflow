/** `28 Th03 2025`. Nhận `YYYY-MM-DD` hoặc date-time của contract; date-time hiện theo giờ của máy người dùng. */
export function formatDate(value: string) {
  // Ngày không có giờ phải giữ nguyên: `new Date('2025-03-28')` là nửa đêm UTC, có thể lùi một ngày.
  const [year, month, day] = value.includes('T') ? localParts(new Date(value)) : value.split('-')
  return `${day} Th${month} ${year}`
}

function localParts(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0'))
}

const vietnamDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }) // dạng YYYY-MM-DD

/** Ngày `YYYY-MM-DD` đã qua, tính theo Asia/Ho_Chi_Minh như backend. */
export function isPastDate(value: string, now = new Date()) {
  return value < vietnamDate.format(now)
}
