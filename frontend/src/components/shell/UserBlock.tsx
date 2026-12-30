import { useState } from 'react'
import { Link } from 'react-router'
import { logout, useSession } from '../../api/auth'
import { errorMessage } from '../../api/http'
import { Icon } from '../ui/Icon'

export function UserBlock({ collapsed }: { collapsed: boolean }) {
  const session = useSession()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  if (session.status !== 'authenticated') return null
  const { full_name, email } = session.user

  async function handleLogout() {
    setPending(true)
    setError(undefined)
    try {
      await logout()
    } catch (reason) {
      setError(`Chưa đăng xuất được. ${errorMessage(reason)}`)
      setPending(false)
    }
  }

  return (
    <div className={`relative shrink-0 border-t border-border ${collapsed ? 'px-1 py-4' : 'p-4'}`}>
      <div className={`flex items-center gap-1 ${collapsed ? 'flex-col' : ''}`}>
        <Link
          to="/settings"
          title={`${full_name}\n${email}`}
          className={`flex h-13.5 items-center gap-3 rounded-md p-2 transition-colors hover:bg-subtle ${collapsed ? '' : 'min-w-0 flex-1'}`}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-subtle text-ink-2">
            <Icon name="person" className="text-[20px]" />
          </span>
          <span className={collapsed ? 'sr-only' : 'min-w-0 flex-1'}>
            <span className="block truncate font-heading font-semibold">{full_name}</span>
            <span className="block truncate text-[13px]/[18px] text-muted">{email}</span>
          </span>
        </Link>
        <button
          type="button"
          aria-label="Đăng xuất"
          title="Đăng xuất"
          disabled={pending}
          onClick={handleLogout}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="logout" />
        </button>
      </div>
      {error && (
        <p
          role="alert"
          className={`text-[13px]/[18px] text-error ${collapsed ? 'absolute bottom-4 left-full z-10 ml-2 w-60 rounded-md border border-border bg-card p-3 shadow-lg' : 'mt-2 px-2'}`}
        >
          {error}
        </p>
      )}
    </div>
  )
}
