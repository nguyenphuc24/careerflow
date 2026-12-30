import { useLogout, useSession } from '../api/auth'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'

export function Settings() {
  const session = useSession()
  const { pending, error, handleLogout } = useLogout()
  if (session.status !== 'authenticated') return null
  const { id, full_name, email } = session.user

  return (
    <section className="flex w-full max-w-212 flex-col gap-5 rounded-lg border border-border bg-card p-5">
      <div className="flex flex-col gap-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 basis-60 items-center gap-4">
            <Avatar id={id} name={full_name} className="size-16 text-2xl" />
            <h2 className="min-w-0 font-heading text-xl font-semibold wrap-anywhere">{full_name}</h2>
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
      <dl className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ProfileField label="Họ và tên" value={full_name} />
        <ProfileField label="Email cá nhân" value={email} />
      </dl>
    </section>
  )
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <dt className="text-xs font-medium">{label}</dt>
      <dd className="wrap-anywhere text-ink-2">{value}</dd>
    </div>
  )
}
