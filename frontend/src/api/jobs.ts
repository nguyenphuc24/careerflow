import { api } from './client'
import type { CompanyList } from './companies'

export type EmploymentType = 'internship' | 'full_time' | 'part_time' | 'contract' | 'other'
export type JobStatus = 'interested' | 'applied' | 'expired' | 'not_interested'

export type Job = {
  id: string
  title: string
  company: { id: string; name: string }
  location: string | null
  url: string | null
  description: string | null
  salary: string | null
  employment_type: EmploymentType | null
  source: string | null
  /** `YYYY-MM-DD` */
  deadline: string | null
  status: JobStatus
  application_count: number
  archived_at: string | null
  version: number
  created_at: string
  updated_at: string
}

/** Công ty đã lưu, hoặc tên mới. Không gửi cả hai. */
export type CompanyRef = { id: string } | { name: string }

export type JobInput = Pick<
  Job,
  'title' | 'location' | 'url' | 'description' | 'salary' | 'employment_type' | 'source' | 'deadline'
> & {
  company: CompanyRef
  /** Chỉ gửi khi người dùng tự chọn; `applied` do backend đặt. */
  status?: Exclude<JobStatus, 'applied'>
}

export type JobList = { data: Job[]; pagination: CompanyList['pagination'] }

export type JobFilters = { locations: string[]; sources: string[] }

export const jobFiltersPath = '/jobs/filters'
export const jobPath = (id: string) => `/jobs/${encodeURIComponent(id)}`

// Có hạn chờ vì dialog không cho đóng khi đang gửi.
const signal = () => AbortSignal.timeout(30_000)

export function createJob(body: JobInput) {
  return api<Job>('/jobs', { method: 'POST', body, signal: signal() })
}

export function updateJob(id: string, body: JobInput & { version: number }) {
  return api<Job>(jobPath(id), { method: 'PATCH', body, signal: signal() })
}

export function archiveJob(id: string) {
  return api<Job>(`${jobPath(id)}/archive`, { method: 'POST', signal: signal() })
}

export function restoreJob(id: string) {
  return api<Job>(`${jobPath(id)}/restore`, { method: 'POST', signal: signal() })
}
