import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import type { User } from '../../api/auth'
import { ApiError, errorMessage } from '../../api/http'
import { reloadMe, startGoogleLink, unlinkGoogle } from '../../api/me'
import { toast } from '../../lib/toast'
import { useRun } from '../../lib/useRun'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'

/** Mã trong `/settings?error=`, theo mô tả googleCallback của contract. */
function linkErrorMessage(code: string) {
  switch (code) {
    case 'google_cancelled':
      return 'Bạn đã dừng giữa chừng nên chưa liên kết Google.'
    case 'google_failed':
      return 'Không kết nối được với Google. Hãy thử liên kết lại.'
    case 'google_in_use':
      return 'Tài khoản Google này đã liên kết với một tài khoản NextOffer khác. Hãy chọn tài khoản Google khác.'
    default:
      return 'Chưa liên kết được Google. Hãy thử lại.'
  }
}

/** 409 nghĩa là dữ liệu đang hiện đã cũ: tải lại. Không tải được thì vẫn còn lỗi gốc để báo. */
async function reloadIfStale(error: unknown) {
  if (error instanceof ApiError && error.status === 409) return reloadMe().catch(() => undefined)
}

const canUnlink = (user: User) => user.google_email !== null && user.has_password

export function GoogleAccount({ user }: { user: User }) {
  const [params, setParams] = useSearchParams()
  const [message, setMessage] = useState(() => {
    const code = params.get('error')
    return code === null ? undefined : linkErrorMessage(code)
  })
  const { pending, run } = useRun()
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Xoá kết quả khỏi URL để tải lại trang không báo lần nữa.
  useEffect(() => {
    if (!params.has('google') && !params.has('error')) return
    if (params.get('google') === 'linked') toast('Đã liên kết tài khoản Google.')
    setParams(
      (current) => {
        current.delete('google')
        current.delete('error')
        return current
      },
      { replace: true },
    )
  }, [params, setParams])

  // Đổi tình huống thì nút vừa bấm biến mất: đưa focus về tiêu đề.
  const action = user.google_email === null ? 'link' : canUnlink(user) ? 'unlink' : 'none'
  const previousAction = useRef(action)
  useEffect(() => {
    if (previousAction.current === action) return
    previousAction.current = action
    if (document.activeElement === document.body) headingRef.current?.focus()
  }, [action])

  function handleLink() {
    void run(async () => {
      setMessage(undefined)
      try {
        const url = await startGoogleLink()
        // Người dùng đã sang trang khác thì không kéo họ đi.
        if (!headingRef.current) return
        window.location.assign(url)
        // Khoá nút tới khi rời trang. Có hạn chờ vì bấm Stop hoặc Esc thì `pagehide` không xảy ra.
        await new Promise((resolve) => {
          window.addEventListener('pagehide', resolve, { once: true })
          setTimeout(resolve, 5_000)
        })
      } catch (error) {
        await reloadIfStale(error)
        if (!headingRef.current) return toast(`Chưa liên kết được Google. ${errorMessage(error)}`)
        setMessage(errorMessage(error))
      }
    })
  }

  function handleUnlink() {
    return run(async () => {
      setMessage(undefined)
      try {
        await unlinkGoogle()
        toast('Đã huỷ liên kết tài khoản Google.')
      } catch (error) {
        const latest = await reloadIfStale(error)
        // Hộp xác nhận không còn để hiện lỗi.
        if (!headingRef.current || (latest && !canUnlink(latest))) {
          toast(`Chưa huỷ được liên kết Google. ${errorMessage(error)}`)
        }
        throw error
      }
    })
  }

  return (
    <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5">
      <h2 className="font-heading text-base font-semibold">Liên kết tài khoản</h2>
      <div className="flex flex-col gap-3 rounded-md border border-border p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1 basis-60">
            <h3 ref={headingRef} tabIndex={-1} className="font-heading text-sm font-semibold outline-none">
              Tài khoản Google
            </h3>
            <p className="text-[13px]/[18px] wrap-anywhere text-muted">
              {action === 'link' && 'Chưa liên kết. Liên kết để đăng nhập nhanh bằng Google.'}
              {action === 'unlink' && `Đã liên kết với ${user.google_email} (còn mật khẩu dự phòng)`}
              {action === 'none' &&
                `Đã liên kết với ${user.google_email}. Không huỷ liên kết được vì đây là cách đăng nhập duy nhất của bạn.`}
            </p>
          </div>
          {action === 'link' && (
            <Button variant="secondary" locked={pending} onClick={handleLink}>
              {pending ? 'Đang chuyển...' : 'Liên kết Google'}
            </Button>
          )}
          {action === 'unlink' && (
            <ConfirmDialog
              trigger={<Button variant="secondary">Huỷ liên kết</Button>}
              title="Huỷ liên kết tài khoản Google?"
              description={`Bạn sẽ không đăng nhập được bằng ${user.google_email} qua Google nữa. Bạn vẫn đăng nhập được bằng email ${user.email} và mật khẩu.`}
              confirmLabel="Huỷ liên kết"
              cancelLabel="Giữ liên kết"
              pending={pending}
              onConfirm={handleUnlink}
            />
          )}
        </div>
        {message && (
          <p role="alert" className="text-[13px]/[18px] text-error">
            {message}
          </p>
        )}
      </div>
    </section>
  )
}
