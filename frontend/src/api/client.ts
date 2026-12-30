import { toast } from '../lib/toast'
import { getAccessToken, getUserId, refreshSession } from './auth'
import { ApiError, send, type RequestOptions } from './http'

/** Gọi endpoint cần đăng nhập. `path` tính từ sau `/api/v1`. */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = getAccessToken()
  const userId = getUserId()
  try {
    return await send<T>(path, { ...options, token })
  } catch (error) {
    if (!(error instanceof ApiError && error.code === 'unauthorized')) throw error
    // Token đã đổi nghĩa là request khác vừa refresh xong, chỉ cần gửi lại.
    if (getAccessToken() === token) await refreshSession()
    const currentUserId = getUserId()
    if (!currentUserId) throw error
    // Cookie dùng chung giữa các tab: tab khác có thể đã đăng nhập tài khoản khác.
    if (currentUserId !== userId) {
      const message = 'Tài khoản đăng nhập đã thay đổi. Hãy thực hiện lại thao tác.'
      // Trang và form gọi request này đã bị RequireAuth dựng lại, nên phải báo ở ngoài chúng.
      toast(message)
      throw new ApiError(401, 'account_changed', message)
    }
    return send<T>(path, { ...options, token: getAccessToken() })
  }
}
