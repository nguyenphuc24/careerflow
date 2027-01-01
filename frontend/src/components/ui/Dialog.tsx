import { Dialog as RadixDialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

export const overlayClass = 'fixed inset-0 z-50 animate-in ease-out bg-ink/40 fade-in-0'
export const dialogClass =
  'fixed inset-0 z-50 m-auto flex animate-in ease-out fade-in-0 zoom-in-95 slide-in-from-bottom-4 h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col gap-4 overflow-y-auto rounded-lg border border-border bg-card p-5 shadow-lg outline-none'

type DialogProps = {
  title: string
  children: ReactNode
  onClose: () => void
  /** Đưa focus về nơi đã mở dialog. */
  onReturnFocus: () => void
}

/** Dialog đang mở; nơi gọi gỡ khỏi cây để đóng. */
export function Dialog({ title, children, onClose, onReturnFocus }: DialogProps) {
  return (
    <RadixDialog.Root open onOpenChange={onClose}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={overlayClass} />
        <RadixDialog.Content
          aria-describedby={undefined}
          // Bấm nhầm ra ngoài không làm mất nội dung đang nhập.
          onInteractOutside={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => {
            // Radix chỉ biết trả focus về Dialog.Trigger, ở đây không có.
            event.preventDefault()
            onReturnFocus()
          }}
          className={`${dialogClass} max-w-lg`}
        >
          <div className="flex items-center justify-between gap-3">
            <RadixDialog.Title className="font-heading text-base font-semibold">{title}</RadixDialog.Title>
            <RadixDialog.Close
              aria-label="Đóng"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              <Icon name="close" />
            </RadixDialog.Close>
          </div>
          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
