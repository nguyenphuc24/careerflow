import { useEffect, useEffectEvent, useState } from 'react'
import { Icon } from './Icon'

type SearchBoxProps = {
  value: string
  onSearch: (q: string) => void
  /** Tên cho trình đọc màn hình. */
  label: string
  placeholder: string
}

/** Ô tìm giữ chữ đang gõ và chỉ báo ra ngoài khi ngừng gõ 300ms. */
export function SearchBox({ value, onSearch, label, placeholder }: SearchBoxProps) {
  const [text, setText] = useState(value)
  const [previous, setPrevious] = useState(value)
  const [sent, setSent] = useState(value)

  // URL đổi không phải do ô này gửi (Back, xoá tìm kiếm) thì chép vào ô; do ô này gửi thì giữ chữ đang gõ tiếp.
  if (value !== previous) {
    setPrevious(value)
    if (value !== sent) {
      setText(value)
      setSent(value)
    }
  }

  const search = useEffectEvent((next: string) => {
    setSent(next)
    onSearch(next)
  })

  useEffect(() => {
    const next = text.trim()
    if (next === value) return
    const timer = setTimeout(() => search(next), 300)
    return () => clearTimeout(timer)
  }, [text, value])

  return (
    <div className="relative w-full sm:w-64">
      <Icon
        name="search"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-muted"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        maxLength={200}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="block w-full rounded-md border border-border bg-card py-2 pr-3 pl-9 text-[13px]/[20px] outline-none placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary"
      />
    </div>
  )
}
