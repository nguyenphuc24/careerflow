import { useRef, useState } from 'react'

/** Chạy một thao tác gửi; bỏ qua nếu thao tác trước chưa xong. */
export function useRun() {
  const [pending, setPending] = useState(false)
  const running = useRef(false) // chặn ngay lần gửi thứ hai, trước khi nút kịp khoá

  async function run(action: () => Promise<void>) {
    if (running.current) return
    running.current = true
    setPending(true)
    try {
      await action()
    } finally {
      running.current = false
      setPending(false)
    }
  }

  return { pending, run }
}
