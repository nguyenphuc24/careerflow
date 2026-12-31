import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { dismissToast, toast } from '../lib/toast'
import { ApiError, errorMessage, send } from './http'

export type User = {
  id: string
  full_name: string
  email: string
  phone: string | null
  portfolio_url: string | null
  has_password: boolean
  /** null khi chưa liên kết Google. */
  google_email: string | null
  version: number
  created_at: string
}
type Session = { access_token: string; token_type: 'Bearer'; expires_in: number; user: User }

type SessionState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  /** `signedOut`: người dùng tự đăng xuất, khác với phiên hết hạn. */
  | { status: 'anonymous'; signedOut: boolean }
  | { status: 'authenticated'; user: User }

// Token chỉ nằm trong biến này: không vào state React, storage, URL hay log.
let accessToken = ''
let state: SessionState = { status: 'loading' }
const listeners = new Set<() => void>()

function setState(next: SessionState) {
  state = next
  listeners.forEach((listener) => listener())
}

function startSession(session: Session) {
  accessToken = session.access_token
  setState({ status: 'authenticated', user: session.user })
}

function endSession(signedOut: boolean) {
  accessToken = ''
  // Refresh thất bại ngay sau khi tự đăng xuất không biến nó thành hết phiên.
  const alreadySignedOut = state.status === 'anonymous' && state.signedOut
  setState({ status: 'anonymous', signedOut: signedOut || alreadySignedOut })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useSession() {
  return useSyncExternalStore(subscribe, () => state)
}

export function getAccessToken() {
  return accessToken
}

export function getSessionUser() {
  return state.status === 'authenticated' ? state.user : undefined
}

export function getUserId() {
  return getSessionUser()?.id
}

/**
 * Tạo trước khi gửi request, dùng để báo kết quả sau đó. Người dùng đã tự đăng xuất hoặc đổi tài khoản
 * thì không hiện, để không lộ dữ liệu của người trước; hết phiên thì vẫn hiện.
 */
export function sessionToast(): typeof toast {
  const userId = getUserId()
  return (message, action) => {
    if (state.status === 'anonymous' ? state.signedOut : getUserId() !== userId) return
    toast(message, action)
  }
}

/** Cập nhật người dùng của phiên hiện tại; bỏ qua nếu phiên đã kết thúc hoặc đổi tài khoản. */
export function setSessionUser(user: User) {
  if (getUserId() === user.id) setState({ status: 'authenticated', user })
}

/**
 * Các request đổi cookie `cf_refresh` chạy lần lượt, kể cả giữa nhiều tab: backend thu hồi
 * cả phiên khi một refresh token bị dùng hai lần. Web Locks cần HTTPS hoặc localhost, giống cookie Secure.
 */
function authPost<T>(path: string, body?: unknown): Promise<T> {
  return navigator.locks.request('cf_refresh', () =>
    // Có hạn chờ để một request treo không giữ khoá mãi.
    send<T>(`/auth/${path}`, { method: 'POST', body, signal: AbortSignal.timeout(30_000) }),
  )
}

export async function login(body: { email: string; password: string }) {
  startSession(await authPost<Session>('login', body))
}

export async function register(body: { full_name: string; email: string; password: string }) {
  startSession(await authPost<Session>('register', body))
}

let loggingOut: Promise<void> | undefined

/**
 * Lỗi thì ném ra và giữ nguyên phiên, để người dùng không tưởng đã đăng xuất khi cookie vẫn còn.
 * Gọi nhiều lần cùng lúc, kể cả từ hai nút khác nhau, chỉ gửi một request.
 */
export function logout() {
  dismissToast()
  loggingOut ??= authPost<void>('logout')
    .then(() => {
      endSession(true)
      // Toast hiện trong lúc chờ cũng không được theo sang trang đăng nhập.
      dismissToast()
    })
    .finally(() => {
      loggingOut = undefined
    })
  return loggingOut
}

/** Xử lý chung cho mọi nút đăng xuất: khoá nút khi đang gửi, lỗi thì báo cạnh nút, hoặc bằng toast khi nút đã bị gỡ. */
export function useLogout() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  async function handleLogout() {
    setPending(true)
    setError(undefined)
    try {
      await logout()
    } catch (reason) {
      const message = `Chưa đăng xuất được. ${errorMessage(reason)}`
      if (!mounted.current) return toast(message)
      setError(message)
      setPending(false)
    }
  }

  return { pending, error, handleLogout }
}

let refreshing: Promise<void> | undefined

/** Lấy access token mới. Gọi nhiều lần cùng lúc chỉ gửi một request. */
export function refreshSession() {
  refreshing ??= authPost<Session>('refresh')
    .then(startSession, (error: unknown) => {
      // Chỉ 401 mới là hết phiên; mất mạng hoặc 5xx thì phiên có thể vẫn còn.
      if (error instanceof ApiError && error.status === 401) endSession(false)
      throw error
    })
    .finally(() => {
      refreshing = undefined
    })
  return refreshing
}

/** Khôi phục phiên khi mở app hoặc khi bấm "Thử lại". */
export async function restoreSession() {
  setState({ status: 'loading' })
  try {
    await refreshSession()
  } catch (error) {
    if (state.status === 'loading') setState({ status: 'error', message: errorMessage(error) })
  }
}

export function googleStartUrl(returnTo: string) {
  return `/api/v1/auth/google/start?return_to=${encodeURIComponent(returnTo)}`
}
