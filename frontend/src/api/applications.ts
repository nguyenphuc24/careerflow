import { api } from './client'
import type { JobInput } from './jobs'

export type ApplicationStatus =
  | 'preparing'
  | 'applied'
  | 'reviewing'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'withdrawn'

export type Application = {
  id: string
  job: { id: string; title: string; salary: string | null }
  company: { id: string; name: string; location: string | null }
  status: ApplicationStatus
  allowed_transitions: ApplicationStatus[]
  applied_on: string | null
  url: string | null
  cv_version: string | null
  documents: string | null
  archived_at: string | null
  version: number
  created_at: string
  updated_at: string
}

export type ApplicationList = {
  data: Application[]
  pagination: { page: number; page_size: number; total_items: number; total_pages: number }
}

export type ApplicationCreate = {
  job: { id: string } | JobInput
  status: ApplicationStatus
  /** Không gửi mà `status` là `applied` thì backend đặt là hôm nay; null là để trống. */
  applied_on?: string
  url: string | null
  cv_version: string | null
  documents: string | null
}

export const applicationPath = (id: string) => `/applications/${encodeURIComponent(id)}`

// Có hạn chờ vì dialog không cho đóng khi đang gửi.
const signal = () => AbortSignal.timeout(30_000)

export function createApplication(body: ApplicationCreate) {
  return api<Application>('/applications', { method: 'POST', body, signal: signal() })
}

/** Các field sửa được trên hồ sơ; vị trí, công ty và mức lương sửa ở cơ hội. */
export type ApplicationInput = Pick<Application, 'applied_on' | 'url' | 'cv_version' | 'documents'>

export type ApplicationEvent = {
  id: string
  /** null ở mục đầu tiên, lúc tạo hồ sơ. */
  from_status: ApplicationStatus | null
  to_status: ApplicationStatus
  created_at: string
}

export type Note = { id: string; body: string; version: number; created_at: string; updated_at: string }

export function updateApplication(id: string, body: ApplicationInput & { version: number }) {
  return api<Application>(applicationPath(id), { method: 'PATCH', body, signal: signal() })
}

/** Truyền hồ sơ vừa nhận từ API: gặp 409 thì tải lại, không gửi lại với `version` mới. */
export function changeApplicationStatus({ id, version }: Pick<Application, 'id' | 'version'>, status: ApplicationStatus) {
  return api<Application>(`${applicationPath(id)}/status`, {
    method: 'POST',
    body: { version, status },
    signal: signal(),
  })
}

export function archiveApplication(id: string) {
  return api<Application>(`${applicationPath(id)}/archive`, { method: 'POST', signal: signal() })
}

export function restoreApplication(id: string) {
  return api<Application>(`${applicationPath(id)}/restore`, { method: 'POST', signal: signal() })
}

export const applicationEventsPath = (id: string) => `${applicationPath(id)}/events`
export const applicationNotesPath = (id: string) => `${applicationPath(id)}/notes`
const notePath = (applicationId: string, id: string) => `${applicationNotesPath(applicationId)}/${encodeURIComponent(id)}`

export function createNote(applicationId: string, body: string) {
  return api<Note>(applicationNotesPath(applicationId), { method: 'POST', body: { body }, signal: signal() })
}

export function updateNote(applicationId: string, { id, version }: Note, body: string) {
  return api<Note>(notePath(applicationId, id), { method: 'PATCH', body: { version, body }, signal: signal() })
}

export function deleteNote(applicationId: string, id: string) {
  return api<void>(notePath(applicationId, id), { method: 'DELETE', signal: signal() })
}
