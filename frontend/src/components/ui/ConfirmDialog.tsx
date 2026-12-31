import { AlertDialog } from 'radix-ui'
import { useState, type ReactNode } from 'react'
import { errorMessage } from '../../api/http'
import { Button } from './Button'
import { dialogClass, overlayClass } from './Dialog'

type ConfirmDialogProps = {
  /** Nút mở hộp xác nhận. */
  trigger: ReactNode
  title: string
  description: string
  confirmLabel: string
  /** Đổi khi nhãn "Huỷ" dễ nhầm với nút xác nhận. */
  cancelLabel?: string
  pending: boolean
  /** Lỗi ném ra được hiện trong hộp. Thành công thì hộp đóng. */
  onConfirm: () => Promise<void>
}

export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Huỷ',
  pending,
  onConfirm,
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()

  function handleOpenChange(next: boolean) {
    if (pending) return
    setError(undefined)
    setOpen(next)
  }

  async function handleConfirm() {
    setError(undefined)
    try {
      await onConfirm()
      setOpen(false)
    } catch (reason) {
      setError(errorMessage(reason))
    }
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={handleOpenChange}>
      <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={overlayClass} />
        <AlertDialog.Content className={`${dialogClass} max-w-md`}>
          <AlertDialog.Title className="font-heading text-base font-semibold wrap-anywhere">{title}</AlertDialog.Title>
          <AlertDialog.Description className="wrap-anywhere text-ink-2">{description}</AlertDialog.Description>
          {error && (
            <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[13px]/[18px] text-on-danger-soft">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary" locked={pending}>
                {cancelLabel}
              </Button>
            </AlertDialog.Cancel>
            {/* Không dùng AlertDialog.Action vì nó đóng hộp trước khi có kết quả. */}
            <Button locked={pending} onClick={() => void handleConfirm()}>
              {pending ? 'Đang gửi...' : confirmLabel}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
