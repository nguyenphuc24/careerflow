import { AlertDialog } from 'radix-ui'
import { useState } from 'react'
import { Button } from '../../ui/Button'
import { dialogClass, overlayClass } from '../../ui/Dialog'

/** Hỏi lại trước khi bỏ nội dung chưa lưu. Khác ConfirmDialog: mở bằng Esc hoặc Back nên không có nút mở. */
export function DiscardDialog({ onKeep, onDiscard }: { onKeep: () => void; onDiscard: () => void }) {
  const [opener] = useState(() => document.activeElement)
  return (
    <AlertDialog.Root open onOpenChange={onKeep}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={overlayClass} />
        <AlertDialog.Content
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            if (opener instanceof HTMLElement) opener.focus()
          }}
          className={`${dialogClass} max-w-md`}
        >
          <AlertDialog.Title className="font-heading text-base font-semibold">Bỏ nội dung chưa lưu?</AlertDialog.Title>
          <AlertDialog.Description className="text-ink-2">
            Phần bạn đang nhập chưa được lưu và sẽ mất nếu đóng.
          </AlertDialog.Description>
          <div className="flex flex-wrap justify-end gap-3">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary">Viết tiếp</Button>
            </AlertDialog.Cancel>
            {/* Không dùng AlertDialog.Action vì nó gọi thêm onOpenChange, tức là onKeep. */}
            <Button onClick={onDiscard}>Bỏ nội dung</Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
