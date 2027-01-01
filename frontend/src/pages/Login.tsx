import { Tabs } from 'radix-ui'
import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { useSession } from '../api/auth'
import logo from '../assets/logo.svg'
import { AuthForm } from '../components/auth/AuthForm'
import { Icon } from '../components/ui/Icon'
import { safeReturnTo } from '../lib/returnTo'

const tabs = {
  login: {
    label: 'Đăng nhập',
    heading: 'Chào mừng trở lại',
    description: 'Đăng nhập để tiếp tục theo dõi hồ sơ và lịch trình của bạn.',
  },
  register: {
    label: 'Đăng ký tài khoản',
    heading: 'Tạo tài khoản mới',
    description: 'Bắt đầu lưu cơ hội việc làm, quản lý hồ sơ và lịch phỏng vấn.',
  },
}

/** Mã trong `/login?error=`, theo mô tả googleCallback của contract. */
function googleErrorMessage(code: string) {
  switch (code) {
    case 'google_cancelled':
      return 'Bạn đã huỷ đăng nhập bằng Google.'
    case 'google_failed':
      return 'Không đăng nhập được bằng Google. Hãy thử lại hoặc dùng email.'
    case 'account_link_required':
      return 'Email Google này đã có tài khoản NextOffer. Hãy đăng nhập bằng email và mật khẩu.'
    default:
      return 'Không đăng nhập được. Hãy thử lại.'
  }
}

export function Login() {
  const session = useSession()
  const [params, setParams] = useSearchParams()
  const [email, setEmail] = useState('')

  const returnTo = safeReturnTo(params.get('return_to'))
  if (session.status === 'authenticated') return <Navigate to={returnTo} replace />

  const tab = params.get('tab') === 'register' ? 'register' : 'login'
  const errorCode = params.get('error')
  const formProps = {
    returnTo,
    notice: errorCode === null ? undefined : googleErrorMessage(errorCode),
    email,
    onEmailChange: setEmail,
  }

  function changeTab(value: string) {
    setParams(
      (current) => {
        current.set('tab', value)
        current.delete('error')
        return current
      },
      { replace: true },
    )
  }

  return (
    <main className="grid min-h-screen grid-cols-1 content-start lg:grid-cols-12 lg:content-stretch">
      <title>{`${tabs[tab].label} — NextOffer`}</title>
      <BrandPanel />
      <section className="stagger flex items-center justify-center p-6 lg:col-span-5 lg:p-10">
        <div className="flex w-full max-w-md flex-col gap-6 rounded-lg border border-border bg-card p-5 sm:p-8">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-heading text-2xl font-bold tracking-[-0.25px]">{tabs[tab].heading}</h2>
            <p className="text-[13px]/[18px] text-ink-2">{tabs[tab].description}</p>
          </div>

          <Tabs.Root value={tab} onValueChange={changeTab} className="flex flex-col gap-6">
            <Tabs.List
              aria-label="Tài khoản"
              className="grid grid-cols-2 gap-1 rounded-md border border-border bg-subtle p-1"
            >
              {Object.entries(tabs).map(([value, { label }]) => (
                <Tabs.Trigger
                  key={value}
                  value={value}
                  className="rounded-sm py-2 text-xs font-medium text-ink-2 transition-colors hover:text-ink data-[state=active]:bg-card data-[state=active]:text-ink"
                >
                  {label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            <Tabs.Content value="login">
              <AuthForm mode="login" {...formProps} />
            </Tabs.Content>
            <Tabs.Content value="register">
              <AuthForm mode="register" {...formProps} />
            </Tabs.Content>
          </Tabs.Root>

          <p className="text-center text-[13px]/[18px] text-muted">
            Bằng việc tiếp tục, bạn đồng ý bảo mật dữ liệu tìm việc cá nhân trên NextOffer.
          </p>
        </div>
      </section>
    </main>
  )
}

function BrandPanel() {
  return (
    <section className="stagger flex flex-col justify-between gap-6 border-b border-border bg-card p-6 lg:col-span-7 lg:gap-10 lg:border-r lg:border-b-0 lg:p-14">
      <p className="flex items-center gap-3 font-heading text-2xl font-bold tracking-[-0.25px]">
        <img src={logo} alt="" width={34} height={26} />
        nextoffer
      </p>

      <div className="flex w-full max-w-2xl flex-col gap-8">
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-[28px]/[36px] font-bold tracking-[-0.25px] lg:text-[36px]/[44px] lg:tracking-[-0.5px]">
            Tổ chức mọi cơ hội thực tập, hồ sơ ứng tuyển và lịch trình phỏng vấn tại một nơi.
          </h1>
          <p className="text-base font-semibold text-ink-2">
            Theo dõi tiến trình tuyển dụng rõ ràng, không bỏ lỡ hạn nộp hay buổi phỏng vấn quan trọng nào.
          </p>
        </div>
        <ProductIllustration />
      </div>

      <ul className="hidden flex-wrap items-center gap-8 font-medium text-ink-2 lg:flex">
        <Feature icon="bookmark_added" label="Lưu tin & ghi chú CV" />
        <Feature icon="event_available" label="Lịch trình & lời nhắc" />
        <Feature icon="insights" label="Thống kê hành trình" />
      </ul>
    </section>
  )
}

function Feature({ icon, label }: { icon: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <Icon name={icon} className="text-[20px] text-primary" />
      {label}
    </li>
  )
}

/** Hình minh hoạ tĩnh, không phải dữ liệu của app. */
function ProductIllustration() {
  return (
    <div
      aria-hidden="true"
      className="hidden flex-col gap-5 rounded-lg border border-border bg-canvas p-6 tabular-nums lg:flex"
    >
      <div className="flex items-center justify-between">
        <span className="font-heading text-base font-semibold">Tiến trình tuần này</span>
        <span className="font-mono text-xs font-medium text-primary">26 hồ sơ · 3 phỏng vấn</span>
      </div>
      <div className="grid grid-cols-3 gap-3.5">
        <IllustrationStat label="Đang theo dõi" value="14" />
        <IllustrationStat label="Phỏng vấn" value="3" className="text-primary" />
        <IllustrationStat label="Nhận đề nghị" value="1" className="text-on-success-soft" />
      </div>
      <div className="flex flex-col gap-2.5">
        <IllustrationRow
          initial="S"
          avatarClass="bg-warning-soft text-on-warning-soft"
          title="Shopee Vietnam · PM Intern"
          note="Phỏng vấn vòng 2 · 14:00 hôm nay"
          status="Phỏng vấn"
        />
        <IllustrationRow
          initial="M"
          avatarClass="bg-primary-soft text-on-primary-soft"
          title="MoMo · UX Researcher Intern"
          note="Phản hồi đề nghị trước 22/03"
          status="Nhận đề nghị"
        />
      </div>
    </div>
  )
}

function IllustrationStat({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className="rounded-md border border-border bg-card p-4">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className={`mt-1 font-heading text-2xl font-bold ${className}`}>{value}</p>
    </div>
  )
}

type IllustrationRowProps = { initial: string; avatarClass: string; title: string; note: string; status: string }

function IllustrationRow({ initial, avatarClass, title, note, status }: IllustrationRowProps) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border bg-card px-4 py-3">
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full font-heading font-semibold ${avatarClass}`}
      >
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-heading text-base font-semibold">{title}</p>
        <p className="truncate text-[13px]/[18px] text-muted">{note}</p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium">
        <span className="size-1.5 rounded-full bg-success" />
        {status}
      </span>
    </div>
  )
}
