import { useState } from 'react'
import { useGet } from '../../../api/useGet'

/** Như `useGet`, nhưng tải lại bị lỗi vẫn giữ dữ liệu đang hiện, để form đang gõ dở không bị gỡ mất. */
export function useKept<T>(path: string) {
  const { data, error, loading, reload } = useGet<T>(path)
  const [seen, setSeen] = useState<T>()
  const [kept, setKept] = useState<T>()
  if (data !== undefined && data !== seen) {
    setSeen(data)
    setKept(data)
  }
  return { data: kept, setData: setKept, error, loading, reload }
}
