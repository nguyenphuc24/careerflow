import type { EmploymentType, Job, JobInput, JobStatus } from '../api/jobs'
import { formatDate } from './date'
import { lengthErrors, normalizeHttpUrl, readText } from './form'

export const jobViews = ['grid', 'list', 'category'] as const

/** Nhãn và màu chấm của trạng thái cơ hội, theo thứ tự hiện trên tab và ở chế độ Phân loại. */
export const jobStatuses: Record<JobStatus, { label: string; dot: string }> = {
  interested: { label: 'Quan tâm', dot: 'bg-info' },
  applied: { label: 'Đã ứng tuyển', dot: 'bg-success' },
  expired: { label: 'Hết hạn', dot: 'bg-muted' },
  not_interested: { label: 'Không còn quan tâm', dot: 'bg-muted' },
}

/** Trạng thái người dùng tự chọn được: JobStatusChoice trong contract. */
export const jobStatusChoices: Record<NonNullable<JobInput['status']>, string> = {
  interested: jobStatuses.interested.label,
  expired: jobStatuses.expired.label,
  not_interested: jobStatuses.not_interested.label,
}

export const employmentTypes: Record<EmploymentType, string> = {
  internship: 'Thực tập',
  full_time: 'Toàn thời gian',
  part_time: 'Bán thời gian',
  contract: 'Hợp đồng',
  other: 'Khác',
}

function keyOf<K extends string>(record: Record<K, unknown>, value: unknown) {
  return (Object.keys(record) as K[]).find((key) => key === value)
}

const filterNames = ['q', 'company_id', 'location', 'status', 'employment_type', 'source'] as const
export type JobFilterName = (typeof filterNames)[number]

/** Đọc trạng thái danh sách từ URL; giá trị không hợp lệ về mặc định. */
export function readJobParams(params: URLSearchParams) {
  const text = (name: JobFilterName, max: number) => [...(params.get(name) ?? '').trim()].slice(0, max).join('')
  const page = /^[1-9]\d*$/.test(params.get('page') ?? '') ? Number(params.get('page')) : 1
  const filters: Record<JobFilterName, string> = {
    q: text('q', 200),
    company_id: text('company_id', 200),
    location: text('location', 200),
    status: keyOf(jobStatuses, params.get('status')) ?? '',
    employment_type: keyOf(employmentTypes, params.get('employment_type')) ?? '',
    source: text('source', 100),
  }
  return {
    view: jobViews.find((item) => item === params.get('view')) ?? 'grid',
    archived: params.get('archived') === 'true',
    page: Number.isSafeInteger(page) ? page : 1,
    filters,
  }
}

type ListQuery = Pick<ReturnType<typeof readJobParams>, 'page' | 'archived' | 'filters'>

export function jobListPath({ page, archived, filters }: ListQuery) {
  const query = new URLSearchParams({ page: String(page) })
  for (const name of filterNames) if (filters[name]) query.set(name, filters[name])
  if (archived) query.set('archived', 'true')
  return `/jobs?${query}`
}

/** Nhóm các cơ hội của một trang theo thứ tự của `jobStatuses`, bỏ nhóm rỗng. */
export function groupByStatus(jobs: Job[]) {
  return (Object.keys(jobStatuses) as JobStatus[])
    .map((status) => ({ status, items: jobs.filter((job) => job.status === status) }))
    .filter(({ items }) => items.length > 0)
}

export const jobName = (job: { title: string; company: { name: string } }) => `${job.company.name} · ${job.title}`

/** Các field chữ, nhãn và độ dài tối đa theo JobCreate trong contract. */
const textFields = {
  title: { label: 'Vị trí', max: 200 },
  company: { label: 'Công ty', max: 200 },
  location: { label: 'Địa điểm', max: 200 },
  salary: { label: 'Mức lương', max: 100 },
  source: { label: 'Nguồn', max: 100 },
  url: { label: 'Link tin tuyển dụng', max: 2048 },
  description: { label: 'Mô tả và yêu cầu', max: 20000 },
}
export const jobFields = {
  ...textFields,
  employment_type: { label: 'Loại công việc' },
  deadline: { label: 'Hạn nộp' },
  status: { label: 'Trạng thái' },
}
export type JobField = keyof typeof jobFields

/** Đổi dữ liệu form thành body của contract, kèm lỗi theo field. `status` chỉ có khi form gửi nó. */
export function parseJobForm(form: FormData) {
  const url = readText(form, 'url')
  const deadline = readText(form, 'deadline')
  const companyId = readText(form, 'company_id')
  const companyName = readText(form, 'company_name')
  const status = keyOf(jobStatusChoices, form.get('status'))
  const body: JobInput = {
    title: readText(form, 'title') ?? '',
    company: companyId ? { id: companyId } : { name: companyName ?? '' },
    location: readText(form, 'location'),
    employment_type: keyOf(employmentTypes, form.get('employment_type')) ?? null,
    salary: readText(form, 'salary'),
    source: readText(form, 'source'),
    url: url && (normalizeHttpUrl(url) ?? url),
    deadline,
    description: readText(form, 'description'),
    ...(status && { status }),
  }
  const errors = lengthErrors(textFields, { ...body, company: companyName })
  if (!body.title) errors.title = 'Nhập tên vị trí.'
  if (!companyId && !companyName) errors.company = 'Chọn công ty đã lưu hoặc nhập tên mới.'
  if (url && !normalizeHttpUrl(url)) {
    errors.url ??= 'Link cần là địa chỉ đầy đủ, ví dụ https://congty.vn/tuyen-dung.'
  }
  // Ô ngày cho nhập năm quá bốn chữ số, contract thì không nhận.
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) errors.deadline = 'Hạn nộp chưa hợp lệ.'
  return { body, errors }
}

type JobTextSource = Pick<Job, Exclude<JobField, 'company'>> & { company: { name: string } }

/** Giá trị từng field dưới dạng chữ, để báo phần chưa lưu được khi gặp 409. */
export function jobTexts(job: JobTextSource): Record<JobField, string | null> {
  return {
    title: job.title,
    company: job.company.name,
    location: job.location,
    employment_type: job.employment_type && employmentTypes[job.employment_type],
    salary: job.salary,
    source: job.source,
    url: job.url,
    deadline: job.deadline && formatDate(job.deadline),
    description: job.description,
    status: jobStatuses[job.status].label,
  }
}
