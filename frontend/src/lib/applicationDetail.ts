import type { Application, ApplicationInput, ApplicationStatus, Note } from '../api/applications'
import { ApiError, errorMessage } from '../api/http'
import { applicationFields, parseApplicationForm } from './applications'
import { lengthErrors, readText } from './form'
import { applicationStatuses } from './status'

/** Nhãn các field sửa được của hồ sơ, gồm ngày ứng tuyển không có giới hạn độ dài. */
export const applicationInputFields = { applied_on: { label: 'Ngày ứng tuyển' }, ...applicationFields }
export type ApplicationInputField = keyof typeof applicationInputFields

/** Như lúc tạo hồ sơ, nhưng để trống ngày ứng tuyển là xoá ngày cũ. */
export function parseApplicationEdit(form: FormData) {
  const { body, errors } = parseApplicationForm(form)
  const input: ApplicationInput = { ...body, applied_on: body.applied_on ?? null }
  return { body: input, errors }
}

const noteFields = { body: { label: 'Ghi chú', max: 10_000 } }

export function parseNoteForm(form: FormData) {
  const body = readText(form, 'body') ?? ''
  return { body, error: body ? lengthErrors(noteFields, { body }).body : 'Nhập nội dung ghi chú.' }
}

/** Ghi chú đang mở form sửa mà danh sách mới không còn thì vẫn giữ, đúng chỗ cũ (mới tạo ở trên). */
export function withOpenEdits(notes: Note[], edits: Note[]) {
  const missing = edits.filter((edit) => !notes.some((note) => note.id === edit.id))
  if (missing.length === 0) return notes
  return [...notes, ...missing].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
}

type Location = { pathname: string; search: string }

/** Hai URL cùng mở một khung chi tiết. */
export const isSameDetail = (a: Location, b: Location) =>
  a.pathname === b.pathname &&
  new URLSearchParams(a.search).get('application_id') === new URLSearchParams(b.search).get('application_id')

/** Trạng thái hiện tại và các bước chuyển backend cho phép, theo thứ tự chung. */
export function statusOptions({ status, allowed_transitions }: Pick<Application, 'status' | 'allowed_transitions'>) {
  const options: Record<string, string> = {}
  for (const key of Object.keys(applicationStatuses) as ApplicationStatus[]) {
    if (key === status || allowed_transitions.includes(key)) options[key] = applicationStatuses[key].label
  }
  return options
}

export const isNotFound = (error: unknown) => error instanceof ApiError && error.code === 'not_found'

/** Dữ liệu đang hiện đã cũ, cần tải lại. */
export const isStale = (error: unknown) => isNotFound(error) || (error instanceof ApiError && error.status === 409)

/** Câu báo khi đổi trạng thái không được; nơi gọi tải lại nếu `isStale`. */
export function statusErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.code === 'version_conflict') {
    return 'Chưa đổi trạng thái vì hồ sơ đã được thay đổi ở nơi khác. Hãy xem lại bản mới nhất rồi chọn lại.'
  }
  return `Chưa đổi được trạng thái. ${errorMessage(error)}`
}

type Control = Pick<HTMLTextAreaElement, 'value' | 'defaultValue'>

// `value` của textarea luôn dùng \n, còn `defaultValue` giữ nguyên \r\n từ API.
export const isChanged = ({ value, defaultValue }: Control) => value !== defaultValue.replace(/\r\n?/g, '\n')

/** Có nội dung chưa lưu trong các form đánh dấu `data-draft`. Ô nhập trong các form này phải dùng `defaultValue`. */
export function hasDraft(root: ParentNode) {
  return [...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('form[data-draft] :is(input, textarea)')].some(
    // Ngày gõ dở có `value` rỗng.
    (control) => isChanged(control) || control.validity.badInput,
  )
}
