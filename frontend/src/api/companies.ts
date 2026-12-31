import { api } from './client'

export type Company = {
  id: string
  name: string
  industry: string | null
  location: string | null
  website: string | null
  notes: string | null
  job_count: number
  application_count: number
  archived_at: string | null
  version: number
  created_at: string
  updated_at: string
}

export type CompanyInput = Pick<Company, 'name' | 'industry' | 'location' | 'website' | 'notes'>

export type CompanyList = {
  data: Company[]
  pagination: { page: number; page_size: number; total_items: number; total_pages: number }
}

export const companyPath = (id: string) => `/companies/${encodeURIComponent(id)}`

// Có hạn chờ vì dialog không cho đóng khi đang gửi.
const signal = () => AbortSignal.timeout(30_000)

export function createCompany(body: CompanyInput) {
  return api<Company>('/companies', { method: 'POST', body, signal: signal() })
}

export function updateCompany(id: string, body: CompanyInput & { version: number }) {
  return api<Company>(companyPath(id), { method: 'PATCH', body, signal: signal() })
}

export function archiveCompany(id: string) {
  return api<Company>(`${companyPath(id)}/archive`, { method: 'POST', signal: signal() })
}

export function restoreCompany(id: string) {
  return api<Company>(`${companyPath(id)}/restore`, { method: 'POST', signal: signal() })
}
