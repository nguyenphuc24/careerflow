/** Các số trang cần hiện: đầu, cuối và quanh trang hiện tại; `null` là chỗ rút gọn. */
export function pageItems(page: number, totalPages: number) {
  const items: (number | null)[] = []
  let previous = 0
  for (const item of [...new Set([1, page - 1, page, page + 1, totalPages])]) {
    if (item <= previous || item > totalPages) continue
    if (item > previous + 1) items.push(null)
    items.push(item)
    previous = item
  }
  return items
}
