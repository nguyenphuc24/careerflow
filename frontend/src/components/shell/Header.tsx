import { useMatches } from 'react-router'
import { Icon } from '../ui/Icon'
import { MobileNav } from './MobileNav'

const lockedReason = 'Chức năng này chưa dùng được, sẽ có ở phiên bản sau.'

export function Header() {
  const { title } = useMatches().at(-1)?.handle as { title: string }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-6">
      <title>{`${title} — CareerFlow`}</title>
      <div className="flex min-w-0 items-center gap-2">
        <MobileNav />
        <h1 className="truncate font-heading text-xl font-semibold">{title}</h1>
      </div>

      {/* aria-disabled thay vì disabled để bàn phím vẫn tới được và nghe lý do khoá. */}
      <div className="flex shrink-0 items-center gap-3">
        <span id="locked-reason" hidden>
          {lockedReason}
        </span>
        {/* Dưới 640px ô tìm thu lại còn icon. */}
        <div className="relative w-9 sm:w-64" title={lockedReason}>
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-[18px] text-muted sm:left-3"
          />
          <input
            type="search"
            readOnly
            aria-disabled="true"
            aria-label="Tìm nhanh"
            aria-describedby="locked-reason"
            placeholder="Tìm nhanh công ty, vị trí..."
            className="block w-full cursor-not-allowed rounded-md border border-border bg-card py-1.5 pl-8.5 text-[13px]/[18px] placeholder:text-muted sm:pr-3 sm:pl-9"
          />
        </div>
        <button
          type="button"
          aria-disabled="true"
          aria-label="Thông báo"
          aria-describedby="locked-reason"
          title={lockedReason}
          className="inline-flex size-9 cursor-not-allowed items-center justify-center rounded-md border border-border bg-card text-ink-2"
        >
          <Icon name="notifications" className="text-[20px]" />
        </button>
      </div>
    </header>
  )
}
