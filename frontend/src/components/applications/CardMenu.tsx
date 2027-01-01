import { DropdownMenu } from 'radix-ui'
import { useRef } from 'react'
import type { Application, ApplicationStatus } from '../../api/applications'
import { applicationStatuses } from '../../lib/status'
import { Icon } from '../ui/Icon'

const itemClass =
  'flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-[13px]/[20px] outline-none data-highlighted:bg-subtle aria-disabled:cursor-default aria-disabled:text-muted'

type CardMenuProps = {
  application: Application
  /** Đang gửi trạng thái mới. */
  pending: boolean
  onOpen: () => void
  onUp?: () => void
  onDown?: () => void
  onMove: (status: ApplicationStatus) => void
}

/** Menu của thẻ: cách đổi trạng thái và thứ tự không cần kéo, cho bàn phím và cảm ứng. */
export function CardMenu({ application, pending, onOpen, onUp, onDown, onMove }: CardMenuProps) {
  const { job, company, allowed_transitions } = application
  // Chạy sau khi menu đã đóng hẳn: lúc còn mở, menu giữ focus nên không chuyển focus đi được.
  const chosen = useRef<() => void>(undefined)

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        disabled={pending}
        aria-label={`Tuỳ chọn: ${job.title}, ${company.name}`}
        // z-10: nằm trên link phủ cả thẻ.
        className="relative z-10 -my-1 -mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon name="more_horiz" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          collisionPadding={8}
          onCloseAutoFocus={(event) => {
            if (!chosen.current) return
            event.preventDefault()
            chosen.current()
            chosen.current = undefined
          }}
          className="pop-in z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-52 overflow-y-auto rounded-md border border-border bg-card p-1 shadow-lg"
        >
          <DropdownMenu.Item className={itemClass} onSelect={() => (chosen.current = onOpen)}>
            Xem chi tiết
          </DropdownMenu.Item>
          {onUp && (
            <DropdownMenu.Item className={itemClass} onSelect={onUp}>
              Đưa lên
            </DropdownMenu.Item>
          )}
          {onDown && (
            <DropdownMenu.Item className={itemClass} onSelect={onDown}>
              Đưa xuống
            </DropdownMenu.Item>
          )}
          <DropdownMenu.Separator className="my-1 border-t border-border" />
          <DropdownMenu.Group aria-label="Chuyển sang">
            <DropdownMenu.Label className="px-2 py-1 text-xs font-medium text-muted">Chuyển sang</DropdownMenu.Label>
            {allowed_transitions.length === 0 && (
              // Không dùng `disabled` để bàn phím vẫn tới và đọc được lý do.
              <DropdownMenu.Item aria-disabled onSelect={(event) => event.preventDefault()} className={itemClass}>
                Trạng thái này không chuyển tiếp được.
              </DropdownMenu.Item>
            )}
            {(Object.keys(applicationStatuses) as ApplicationStatus[])
              .filter((status) => allowed_transitions.includes(status))
              .map((status) => (
                <DropdownMenu.Item
                  key={status}
                  className={itemClass}
                  onSelect={() => (chosen.current = () => onMove(status))}
                >
                  <span className={`size-1.5 rounded-full ${applicationStatuses[status].dot}`} />
                  {applicationStatuses[status].label}
                </DropdownMenu.Item>
              ))}
          </DropdownMenu.Group>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
