import { Popover } from 'radix-ui'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from 'react'
import type { Company, CompanyList } from '../../api/companies'
import { errorMessage } from '../../api/http'
import { useGet } from '../../api/useGet'
import { companyListPath } from '../../lib/companies'
import { controlProps } from '../ui/Field'
import { Icon } from '../ui/Icon'

const maxOptions = 6

type CompanyComboboxProps = {
  id: string
  /** Tên field trong form; bộ lọc thì không cần. */
  name?: string
  /** Tên cho trình đọc màn hình khi không có `label` trỏ tới. */
  label?: string
  placeholder: string
  error?: string
  text: string
  onTextChange: (text: string) => void
  onPick: (company: Company) => void
  /** Câu hiện khi không có công ty nào khớp chữ đang gõ. */
  emptyMessage: (text: string) => string
}

/** Ô gõ tìm công ty đã lưu. Focus luôn ở ô nhập; phím lên, xuống và Enter để chọn trong danh sách. */
export function CompanyCombobox(props: CompanyComboboxProps) {
  const { id, name, label, placeholder, error, text, onTextChange, onPick, emptyMessage } = props
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const listId = useId()
  const listRef = useRef<HTMLUListElement>(null)

  function changeOpen(next: boolean) {
    setOpen(next)
    setActive(-1)
  }

  function handleKeyDown(event: KeyboardEvent) {
    // Đang gõ dấu bằng bộ gõ thì các phím này thuộc về bộ gõ.
    if (event.nativeEvent.isComposing) return
    const options = listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return changeOpen(true)
      const last = options.length - 1
      if (event.key === 'ArrowDown') setActive(active < last ? active + 1 : Math.min(0, last))
      else setActive(active > 0 ? active - 1 : last)
    }
    if (event.key === 'Enter' && open && options[active]) {
      event.preventDefault()
      options[active].click()
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={changeOpen}>
      <Popover.Anchor asChild>
        <div className="relative">
          <Icon
            name="apartment"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-muted"
          />
          <input
            type="text"
            role="combobox"
            name={name}
            aria-label={label}
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            autoComplete="off"
            placeholder={placeholder}
            value={text}
            onChange={(event) => {
              onTextChange(event.target.value)
              changeOpen(true)
            }}
            onClick={() => setOpen(true)}
            onBlur={() => changeOpen(false)}
            onKeyDown={handleKeyDown}
            {...controlProps(id, error, 'pr-3 pl-9')}
          />
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          role="presentation"
          align="start"
          sideOffset={4}
          // Focus ở lại ô nhập; ô nhập mất focus thì tự đóng.
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          onMouseDown={(event) => event.preventDefault()}
          className="pop-in z-50 max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) overflow-y-auto rounded-md border border-border bg-card p-1 text-[13px]/[20px] shadow-lg"
        >
          <Suggestions
            text={text.trim()}
            listId={listId}
            listRef={listRef}
            active={active}
            emptyMessage={emptyMessage}
            onPick={(company) => {
              onPick(company)
              changeOpen(false)
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

type SuggestionsProps = Pick<CompanyComboboxProps, 'text' | 'onPick' | 'emptyMessage'> & {
  listId: string
  listRef: Ref<HTMLUListElement>
  active: number
}

/** Chỉ dựng khi đang mở, nên mỗi lần mở là danh sách mới nhất. */
function Suggestions({ text, listId, listRef, active, onPick, emptyMessage }: SuggestionsProps) {
  const [q, setQ] = useState(text)
  const { data, error, loading } = useGet<CompanyList>(companyListPath({ q, sort: 'name', page: 1, archived: false }))
  const searching = loading || q !== text
  // Đang tìm thì không hiện kết quả của chữ gõ trước, để không chọn nhầm.
  const companies = searching ? [] : (data?.data ?? [])

  useEffect(() => {
    const timer = setTimeout(() => setQ(text), 300)
    return () => clearTimeout(timer)
  }, [text])

  let message = ''
  if (searching) message = 'Đang tìm công ty...'
  else if (error) message = `Chưa tải được công ty đã lưu. ${errorMessage(error)}`
  else if (companies.length === 0) message = text ? emptyMessage(text) : 'Bạn chưa lưu công ty nào.'
  else if (companies.length > maxOptions) message = 'Còn công ty khác, gõ thêm để thu hẹp.'

  return (
    <>
      <ul ref={listRef} id={listId} role="listbox" aria-label="Công ty đã lưu">
        {companies.slice(0, maxOptions).map((company, index) => (
          <li
            key={company.id}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === active}
            onClick={() => onPick(company)}
            className="cursor-pointer rounded-sm px-2 py-1.5 wrap-anywhere hover:bg-subtle aria-selected:bg-subtle"
          >
            {company.name}
            {company.location && <span className="text-muted"> · {company.location}</span>}
          </li>
        ))}
      </ul>
      <p role="status" className={message ? 'px-2 py-1.5 wrap-anywhere text-muted' : 'sr-only'}>
        {message || `${companies.length} công ty`}
      </p>
    </>
  )
}
