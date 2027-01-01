import { Toast } from 'radix-ui'
import { useRef, type MouseEvent } from 'react'
import { dismissToast, runToastAction, useToast } from '../../lib/toast'
import { Icon } from './Icon'

/** Đặt ngoài router để thông báo còn hiện khi trang bên trong bị dựng lại. */
export function Toaster() {
  const toast = useToast()
  const viewportRef = useRef<HTMLOListElement>(null)

  function handleAction(event: MouseEvent) {
    event.preventDefault() // để Radix không đóng thông báo
    // Nút sẽ mất khi có kết quả: giữ focus của người dùng bàn phím trong khung thông báo.
    if (event.currentTarget === document.activeElement) viewportRef.current?.focus()
    runToastAction()
  }

  return (
    <Toast.Provider label="Thông báo" duration={6000}>
      {toast && (
        <Toast.Root
          key={toast.id}
          // Có nút thì hiện lâu hơn để kịp tới bằng bàn phím; Radix tự dừng đếm khi đang hover hoặc focus.
          duration={toast.action && 20_000}
          onOpenChange={dismissToast}
          // Bấm chuột không lấy focus: Radix không tự đóng thông báo khi focus còn ở trong khung.
          onMouseDown={(event) => event.preventDefault()}
          // Radix chặn chuột trên thông báo khi có dialog mở sau nó; nút trên đó vẫn phải bấm được.
          className="pointer-events-auto! flex animate-in ease-out fade-in-0 slide-in-from-bottom-4 items-start justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-lg"
        >
          <Toast.Description className="min-w-0 flex-1 wrap-anywhere">{toast.message}</Toast.Description>
          {toast.action && (
            <Toast.Action
              altText={`${toast.action.label}: nhấn F8, rồi nhấn Tab hai lần để tới nút này.`}
              aria-disabled={toast.running}
              onClick={handleAction}
              // self-end: thông báo kết quả có thể thấp hơn, lần bấm thứ hai vẫn phải trúng nó.
              className="min-h-6 shrink-0 self-end rounded-sm px-1 font-medium text-primary transition hover:underline aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            >
              {toast.action.label}
            </Toast.Action>
          )}
          <Toast.Close
            aria-label="Đóng thông báo"
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted transition-colors hover:text-ink"
          >
            <Icon name="close" />
          </Toast.Close>
        </Toast.Root>
      )}
      <Toast.Viewport
        ref={viewportRef}
        label="Thông báo ({hotkey})"
        // Drawer đang mở thì nằm trên khối người dùng, để không che nút "Đăng xuất".
        className="fixed right-4 bottom-4 in-[:has([data-drawer])]:bottom-24 z-60 w-[calc(100%-2rem)] max-w-sm outline-none"
      />
    </Toast.Provider>
  )
}
