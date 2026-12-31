/** Chữ người dùng nhập, đã bỏ khoảng trắng hai đầu; để trống là null. */
export function readText(form: FormData, field: string) {
  return String(form.get(field) ?? '').trim() || null
}

/** Địa chỉ http hoặc https đúng dạng contract nhận; undefined khi không hợp lệ. */
export function normalizeHttpUrl(value: string) {
  if (!/^https?:\/\//i.test(value) || !URL.canParse(value)) return undefined
  // Contract cần URI chỉ gồm ASCII và giao thức viết thường.
  return /^https?:\/\/[!-~]+$/.test(value) ? value : new URL(value).href
}

/** Địa chỉ do người dùng nhập: chỉ trả về khi là http hoặc https, để không tạo link `javascript:`. */
export function websiteHref(url: string | null) {
  const parsed = url && URL.canParse(url) ? new URL(url) : undefined
  return parsed && ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : undefined
}

/** Lỗi của các field dài quá giới hạn trong contract. */
export function lengthErrors<F extends string>(
  fields: Record<F, { label: string; max: number }>,
  body: NoInfer<Record<F, string | null>>,
) {
  const errors: Partial<Record<string, string>> = {}
  for (const field in fields) {
    const { label, max } = fields[field]
    const value: string | null = body[field]
    // Contract đếm theo ký tự Unicode, `.length` đếm theo UTF-16.
    if ([...(value ?? '')].length > max) errors[field] = `${label} tối đa ${max} ký tự.`
  }
  return errors
}
