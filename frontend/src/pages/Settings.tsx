import { useRef } from 'react'
import { useLogout, useSession } from '../api/auth'
import { GoogleAccount } from '../components/settings/GoogleAccount'
import { EditProfile } from '../components/settings/ProfileForm'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'

export function Settings() {
  const session = useSession()
  const { pending, error, handleLogout } = useLogout()
  const headingRef = useRef<HTMLHeadingElement>(null)
  if (session.status !== 'authenticated') return null
  const { id, full_name } = session.user

  return (
    <div className="flex w-full max-w-212 flex-col gap-5">
      <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5">
        <div className="flex flex-col gap-3 border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 flex-1 basis-60 items-center gap-4">
              <Avatar id={id} name={full_name} className="size-16 text-2xl" />
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="min-w-0 font-heading text-xl font-semibold wrap-anywhere outline-none"
              >
                {full_name}
              </h2>
            </div>
            <Button variant="secondary" locked={pending} onClick={handleLogout}>
              Đăng xuất
            </Button>
          </div>
          {error && (
            <p role="alert" className="text-[13px]/[18px] text-error">
              {error}
            </p>
          )}
        </div>
        <EditProfile headingRef={headingRef} />
      </section>
      <GoogleAccount user={session.user} />
    </div>
  )
}
