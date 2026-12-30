import { useEffect, useState } from 'react'
import { api } from './client'

/** GET theo `path`. Khi đổi `path` hoặc tải lại, `data` và `error` cũ còn giữ tới lúc có kết quả mới. */
export function useGet<T>(path: string) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ key: string; data?: T; error?: unknown }>({ key: '' })
  const key = `${attempt} ${path}`

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    // Đã huỷ thì bỏ cả kết quả lẫn lỗi, nên response cũ không đè response mới.
    api<T>(path, { signal }).then(
      (data) => !signal.aborted && setResult({ key, data }),
      (error: unknown) => !signal.aborted && setResult({ key, error }),
    )
    return () => controller.abort()
  }, [path, key])

  return {
    data: result.data,
    error: result.error,
    loading: result.key !== key,
    reload: () => setAttempt((current) => current + 1),
  }
}
