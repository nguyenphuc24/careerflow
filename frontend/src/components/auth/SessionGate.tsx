import { Fragment, type ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { restoreSession, useSession } from '../../api/auth'
import { EmptyState } from '../ui/EmptyState'
import { ErrorState } from '../ui/ErrorState'

/** Chờ khôi phục phiên xong mới hiện route bên trong. */
export function SessionGate() {
  const session = useSession()
  if (session.status !== 'loading' && session.status !== 'error') return <Outlet />

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <title>NextOffer</title>
      {session.status === 'loading' ? (
        <div role="status">
          <EmptyState icon="hourglass_empty" message="Đang mở NextOffer..." />
        </div>
      ) : (
        <ErrorState message={session.message} onRetry={() => void restoreSession()} />
      )}
    </main>
  )
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const session = useSession()
  const { pathname, search, hash, key } = useLocation()
  if (session.status === 'authenticated') {
    // Đổi tài khoản thì dựng lại cây, không giữ dữ liệu và form của người trước.
    return <Fragment key={session.user.id}>{children}</Fragment>
  }

  // Tự đăng xuất thì không để lại trang cũ cho người dùng máy sau.
  const signedOut = session.status === 'anonymous' && session.signedOut
  const returnTo = encodeURIComponent(pathname + search + hash)
  return (
    <Navigate
      // Navigate chỉ chạy lại khi đích đổi. Back trước khi rời trang thì phải dựng lại để chuyển tiếp;
      // kèm URL vì các mục lịch sử do link #hash tạo ra có cùng key.
      key={`${key} ${returnTo}`}
      to={signedOut ? '/login' : `/login?return_to=${returnTo}`}
      replace
    />
  )
}
