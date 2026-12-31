import { useSyncExternalStore } from 'react'

type ToastAction = { label: string; onClick: () => void }
type ToastState = { id: number; message: string; action?: ToastAction; running?: boolean }

// shortcut: chỉ giữ thông báo mới nhất, đổi thành hàng đợi khi cần hiện nhiều thông báo cùng lúc.
let current: ToastState | undefined
let nextId = 1
const listeners = new Set<() => void>()

function setCurrent(next: ToastState | undefined) {
  current = next
  listeners.forEach((listener) => listener())
}

export function toast(message: string, action?: ToastAction) {
  setCurrent({ id: nextId++, message, action })
}

export function dismissToast() {
  setCurrent(undefined)
}

/**
 * Chạy nút của thông báo đúng một lần. Thông báo ở lại, nút bị khoá, tới khi thông báo kết quả thay thế:
 * đóng ngay thì lần bấm thứ hai rơi xuống trang phía dưới.
 */
export function runToastAction() {
  if (!current?.action || current.running) return
  const { id, action } = current
  setCurrent({ ...current, running: true })
  // Không có kết quả thì cũng không để kẹt; bằng hạn chờ của request.
  setTimeout(() => current?.id === id && dismissToast(), 30_000)
  action.onClick()
}

export function getToast() {
  return current
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useToast() {
  return useSyncExternalStore(subscribe, getToast)
}
