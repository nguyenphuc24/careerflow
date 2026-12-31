import { useEffect, useEffectEvent } from 'react'
import type { ApplicationStatus } from '../api/applications'

type Listener = (statuses?: ApplicationStatus[]) => void

const listeners = new Set<Listener>()

/**
 * Báo dữ liệu vừa đổi từ ngoài trang, ví dụ "Hoàn tác" trên thông báo.
 * `statuses`: chỉ các cột kanban này đổi, cột khác không cần tải lại.
 */
export function notifyChanged(statuses?: ApplicationStatus[]) {
  listeners.forEach((listener) => listener(statuses))
}

/** Trang đang mở tải lại danh sách khi có `notifyChanged`. Chỉ tải lại danh sách, không đụng tới form đang nhập. */
export function useChanged(callback: Listener) {
  const onChanged = useEffectEvent(callback)
  useEffect(() => {
    const listener: Listener = (statuses) => onChanged(statuses)
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])
}
