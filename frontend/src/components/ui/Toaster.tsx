import { Toast } from 'radix-ui'
import { dismissToast, useToast } from '../../lib/toast'
import { Icon } from './Icon'

/** Đặt ngoài router để thông báo còn hiện khi trang bên trong bị dựng lại. */
export function Toaster() {
  const toast = useToast()

  return (
    <Toast.Provider label="Thông báo" duration={6000}>
      {toast && (
        <Toast.Root
          key={toast.id}
          onOpenChange={dismissToast}
          className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-lg"
        >
          <Toast.Description className="min-w-0 wrap-anywhere">{toast.message}</Toast.Description>
          <Toast.Close
            aria-label="Đóng thông báo"
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted transition-colors hover:text-ink"
          >
            <Icon name="close" />
          </Toast.Close>
        </Toast.Root>
      )}
      <Toast.Viewport
        label="Thông báo ({hotkey})"
        className="fixed right-4 bottom-4 z-60 w-[calc(100%-2rem)] max-w-sm outline-none"
      />
    </Toast.Provider>
  )
}
