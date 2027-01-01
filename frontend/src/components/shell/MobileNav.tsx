import { Dialog } from 'radix-ui'
import { useEffect, useState } from 'react'
import { Icon } from '../ui/Icon'
import { Sidebar } from './Sidebar'

export function MobileNav() {
  const [open, setOpen] = useState(false)

  // Từ 1024px (lg) sidebar cố định đã hiện: đóng drawer để không khoá trang.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    const close = () => setOpen(false)
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label="Mở menu"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-subtle hover:text-ink lg:hidden"
      >
        <Icon name="menu" className="text-[20px]" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 animate-in ease-out bg-ink/40 fade-in-0" />
        <Dialog.Content
          data-drawer
          aria-describedby={undefined}
          onClick={(event) => {
            if ((event.target as Element).closest('a')) setOpen(false)
          }}
          className="fixed inset-y-0 left-0 z-50 w-60 shadow-lg outline-none transition-transform motion-reduce:transition-none starting:-translate-x-full"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Sidebar buttonIcon="close" buttonLabel="Đóng menu" onButtonClick={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
