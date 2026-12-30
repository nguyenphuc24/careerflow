import { useSyncExternalStore } from 'react'

type ToastState = { id: number; message: string }

// shortcut: chỉ giữ thông báo mới nhất, đổi thành hàng đợi khi cần hiện nhiều thông báo cùng lúc.
let current: ToastState | undefined
let nextId = 1
const listeners = new Set<() => void>()

function setCurrent(next: ToastState | undefined) {
  current = next
  listeners.forEach((listener) => listener())
}

export function toast(message: string) {
  setCurrent({ id: nextId++, message })
}

export function dismissToast() {
  setCurrent(undefined)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useToast() {
  return useSyncExternalStore(subscribe, () => current)
}
