import { getSessionUser, getUserId, setSessionUser, type User } from './auth'
import { api } from './client'

export type ProfileInput = Pick<User, 'full_name' | 'phone' | 'portfolio_url'>

const signal = () => AbortSignal.timeout(30_000)

/** Lấy lại người dùng của phiên khi dữ liệu đang hiện đã cũ. */
export async function reloadMe() {
  const user = await api<User>('/me', { signal: signal() })
  setSessionUser(user)
  return user
}

/** Sửa hồ sơ; tên ở sidebar đổi theo ngay. */
export async function updateMe(body: ProfileInput & { version: number }) {
  const user = await api<User>('/me', { method: 'PATCH', body, signal: signal() })
  setSessionUser(user)
  return user
}

/** Trả về địa chỉ trang Google để điều hướng cả trang tới. */
export async function startGoogleLink() {
  const { authorize_url } = await api<{ authorize_url: string }>('/me/google/link', { method: 'POST', signal: signal() })
  // Địa chỉ không hợp lệ thì `new URL` cũng ném lỗi.
  if (new URL(authorize_url).protocol !== 'https:') throw new Error('authorize_url không phải https')
  return authorize_url
}

export async function unlinkGoogle() {
  const userId = getUserId()
  await api<void>('/me/google', { method: 'DELETE', signal: signal() })
  // Lấy lại từ phiên: hồ sơ hoặc tài khoản có thể đã đổi trong lúc chờ.
  const user = getSessionUser()
  if (user && user.id === userId) setSessionUser({ ...user, google_email: null })
}
