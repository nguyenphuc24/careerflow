import type { Company, CompanyInput } from '../api/companies'

export const companyViews = ['grid', 'list', 'category'] as const
export type CompanyView = (typeof companyViews)[number]

/** Đủ các giá trị `sort` của listCompanies trong contract. */
export const companySorts = {
  '-created_at': 'Mới thêm',
  created_at: 'Thêm lâu nhất',
  '-updated_at': 'Mới cập nhật',
  updated_at: 'Lâu chưa cập nhật',
  name: 'Tên A–Z',
  '-name': 'Tên Z–A',
  industry: 'Lĩnh vực A–Z',
  '-industry': 'Lĩnh vực Z–A',
}
export type CompanySort = keyof typeof companySorts

/** Đọc trạng thái danh sách từ URL; giá trị không hợp lệ về mặc định. */
export function readCompanyParams(params: URLSearchParams) {
  const view = companyViews.find((item) => item === params.get('view')) ?? 'grid'
  const sort = (Object.keys(companySorts) as CompanySort[]).find((item) => item === params.get('sort')) ?? '-created_at'
  const page = /^[1-9]\d*$/.test(params.get('page') ?? '') ? Number(params.get('page')) : 1
  return {
    view,
    // Chế độ Phân loại luôn xếp theo lĩnh vực; `sort` trên URL được giữ cho hai chế độ kia.
    sort: view === 'category' ? 'industry' : sort,
    page: Number.isSafeInteger(page) ? page : 1,
    q: [...(params.get('q') ?? '').trim()].slice(0, 200).join(''),
  }
}

export function companyListPath({ q, sort, page }: { q: string; sort: string; page: number }) {
  const query = new URLSearchParams({ sort, page: String(page) })
  if (q) query.set('q', q)
  return `/companies?${query}`
}

/** Nhóm các công ty của một trang, giữ thứ tự API trả về. */
export function groupByIndustry(companies: Company[]) {
  const groups = new Map<string, Company[]>()
  for (const company of companies) {
    const industry = company.industry || 'Chưa phân loại'
    groups.set(industry, [...(groups.get(industry) ?? []), company])
  }
  return [...groups]
}

/** Website do người dùng nhập: chỉ trả về khi là http hoặc https, để không tạo link `javascript:`. */
export function websiteHref(website: string | null) {
  const url = website && URL.canParse(website) ? new URL(website) : undefined
  return url && ['http:', 'https:'].includes(url.protocol) ? url.href : undefined
}

/** Tên field, nhãn và độ dài tối đa theo CompanyCreate trong contract. */
export const companyFields = {
  name: { label: 'Tên công ty', max: 200 },
  industry: { label: 'Lĩnh vực', max: 100 },
  location: { label: 'Địa điểm', max: 200 },
  website: { label: 'Website', max: 2048 },
  notes: { label: 'Ghi chú', max: 5000 },
}
export type CompanyField = keyof typeof companyFields

/** Đổi dữ liệu form thành body của contract, kèm lỗi theo field. */
export function parseCompanyForm(form: FormData) {
  const read = (field: CompanyField) => String(form.get(field) ?? '').trim() || null
  const body: CompanyInput = {
    name: read('name') ?? '',
    industry: read('industry'),
    location: read('location'),
    website: read('website'),
    notes: read('notes'),
  }

  const errors: Partial<Record<string, string>> = {}
  if (body.website) {
    if (!/^https?:\/\//i.test(body.website) || !URL.canParse(body.website)) {
      errors.website = 'Website cần là địa chỉ đầy đủ, ví dụ https://congty.vn.'
    } else if (!/^https?:\/\/[!-~]+$/.test(body.website)) {
      // Contract cần URI chỉ gồm ASCII và giao thức viết thường.
      body.website = new URL(body.website).href
    }
  }
  for (const [field, { label, max }] of Object.entries(companyFields)) {
    // Contract đếm theo ký tự Unicode, `.length` đếm theo UTF-16.
    if ([...(body[field as CompanyField] ?? '')].length > max) errors[field] = `${label} tối đa ${max} ký tự.`
  }
  if (!body.name) errors.name = 'Nhập tên công ty.'
  return { body, errors }
}
