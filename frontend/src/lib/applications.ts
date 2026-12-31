import type { ApplicationCreate, ApplicationStatus } from '../api/applications'
import type { FieldError } from '../api/http'
import { lengthErrors, normalizeHttpUrl, readText } from './form'
import { applicationStatuses } from './status'

export const applicationViews = ['category', 'list'] as const
export type ApplicationView = (typeof applicationViews)[number]

/** Đủ các giá trị `sort` của listApplications trong contract. */
export const applicationSorts = {
  '-created_at': 'Mới nhất',
  created_at: 'Cũ nhất',
  '-applied_on': 'Ứng tuyển gần đây',
  applied_on: 'Ứng tuyển lâu nhất',
  '-updated_at': 'Mới cập nhật',
  updated_at: 'Lâu chưa cập nhật',
}
export type ApplicationSort = keyof typeof applicationSorts

export type ApplicationFilters = {
  q: string
  status?: ApplicationStatus
  companyId: string
  jobId: string
  appliedFrom: string
  appliedTo: string
  sort: ApplicationSort
  /** Xem hồ sơ đã lưu trữ thay cho danh sách thường. */
  archived: boolean
}

/** Các tham số lọc trên URL, để xoá hết bộ lọc một lần. */
export const filterParams = ['q', 'status', 'company_id', 'job_id', 'applied_from', 'applied_to', 'page']

const keysOf = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as K[]

/** `YYYY-MM-DD` có thật trên lịch; không phải thì là chuỗi rỗng. */
function readDate(value: string | null) {
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value ?? '') ? `${value}T00:00:00Z` : NaN)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value!) ? value! : ''
}

/** Đọc trạng thái danh sách từ URL; giá trị không hợp lệ về mặc định. */
export function readApplicationParams(params: URLSearchParams) {
  const page = /^[1-9]\d*$/.test(params.get('page') ?? '') ? Number(params.get('page')) : 1
  // `new=1` là link mở dialog tạo hồ sơ, khi đó `job_id` là cơ hội chọn sẵn chứ không phải bộ lọc.
  const isNew = params.get('new') === '1'
  const jobId = params.get('job_id') ?? ''
  const filters: ApplicationFilters = {
    q: [...(params.get('q') ?? '').trim()].slice(0, 200).join(''),
    status: keysOf(applicationStatuses).find((item) => item === params.get('status')),
    companyId: params.get('company_id') ?? '',
    jobId: isNew ? '' : jobId,
    appliedFrom: readDate(params.get('applied_from')),
    appliedTo: readDate(params.get('applied_to')),
    sort: keysOf(applicationSorts).find((item) => item === params.get('sort')) ?? '-created_at',
    archived: params.get('archived') === 'true',
  }
  return {
    // Hồ sơ đã lưu trữ luôn xem ở Danh sách; `view` trên URL được giữ cho lúc quay lại.
    view: filters.archived ? 'list' : (applicationViews.find((item) => item === params.get('view')) ?? 'category'),
    page: Number.isSafeInteger(page) ? page : 1,
    filters,
    isNew,
    newJobId: isNew ? jobId : '',
    /** Hồ sơ đang mở khung chi tiết. */
    detailId: params.get('application_id') ?? '',
  }
}

export const isRangeReversed = ({ appliedFrom, appliedTo }: ApplicationFilters) =>
  Boolean(appliedFrom && appliedTo && appliedFrom > appliedTo)

export function applicationListPath(filters: ApplicationFilters, page: number, pageSize = 20) {
  const query = new URLSearchParams({ sort: filters.sort, page: String(page), page_size: String(pageSize) })
  const optional = {
    q: filters.q,
    status: filters.status,
    company_id: filters.companyId,
    job_id: filters.jobId,
    applied_from: filters.appliedFrom,
    applied_to: filters.appliedTo,
    archived: filters.archived && 'true',
  }
  for (const [key, value] of Object.entries(optional)) if (value) query.set(key, value)
  return `/applications?${query}`
}

/** Nhãn và độ dài tối đa theo ApplicationCreate trong contract. */
export const applicationFields = {
  url: { label: 'Đường dẫn liên quan', max: 2048 },
  cv_version: { label: 'Phiên bản CV', max: 200 },
  documents: { label: 'Thư ứng tuyển và tài liệu đã dùng', max: 2000 },
}

/** Đổi phần hồ sơ của form thành body của contract, kèm lỗi theo field. */
export function parseApplicationForm(form: FormData) {
  // Ô đường dẫn tên `application_url` vì form còn ô `url` của cơ hội mới.
  const url = readText(form, 'application_url')
  const body: Omit<ApplicationCreate, 'job' | 'status'> = {
    applied_on: readText(form, 'applied_on') ?? undefined,
    url: url && (normalizeHttpUrl(url) ?? url),
    cv_version: readText(form, 'cv_version'),
    documents: readText(form, 'documents'),
  }
  const errors = lengthErrors(applicationFields, body)
  // Ô ngày cho nhập năm quá bốn chữ số, contract thì không nhận.
  if (body.applied_on && !readDate(body.applied_on)) errors.applied_on = 'Ngày ứng tuyển chưa hợp lệ.'
  if (url && !normalizeHttpUrl(url)) {
    errors.url ??= 'Đường dẫn cần là địa chỉ đầy đủ, ví dụ https://congty.vn/tuyen-dung.'
  }
  return { body, errors }
}

/** Tách lỗi 422: `job.title` về ô `title` của cơ hội mới, còn lại là ô của hồ sơ. */
export function splitFieldErrors(fields: FieldError[]) {
  const job: Partial<Record<string, string>> = {}
  const application: Partial<Record<string, string>> = {}
  for (const { field, message } of fields) {
    const [name, child] = field.split('.')
    if (name === 'job' && child) job[child] = message
    else application[name] = message
  }
  return { job, application }
}
