import { useRef } from 'react'
import { Link } from 'react-router'
import type { ApplicationList } from '../api/applications'
import { useSession } from '../api/auth'
import type { Dashboard as DashboardData } from '../api/dashboard'
import { errorMessage } from '../api/http'
import { useGet } from '../api/useGet'
import { DashboardStats } from '../components/dashboard/DashboardStats'
import { RecentTable } from '../components/dashboard/RecentTable'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { Icon } from '../components/ui/Icon'
import { Skeleton } from '../components/ui/Skeleton'
import { useChanged } from '../lib/changed'

export function Dashboard() {
  const session = useSession()
  const stats = useGet<DashboardData>('/dashboard')
  const recent = useGet<ApplicationList>('/applications?sort=-updated_at&page_size=5')
  const statsHeadingRef = useRef<HTMLHeadingElement>(null)
  const recentHeadingRef = useRef<HTMLHeadingElement>(null)

  useChanged(() => {
    stats.reload()
    recent.reload()
  })

  if (session.status !== 'authenticated') return null

  function renderStats() {
    if (stats.data) return <DashboardStats stats={stats.data} />
    if (stats.loading) {
      return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-26.5" />
          ))}
        </div>
      )
    }
    return (
      <div className="rounded-lg border border-border bg-card">
        <ErrorState
          message={`Chưa tải được số liệu. ${errorMessage(stats.error)}`}
          onRetry={() => {
            // Nút "Thử lại" sắp biến mất: chuyển focus trước để không rơi về `body`.
            statsHeadingRef.current?.focus()
            stats.reload()
          }}
        />
      </div>
    )
  }

  function renderRecent() {
    if (recent.data?.data.length) return <RecentTable applications={recent.data.data} />
    // Bước đầu tiên tuỳ vào số cơ hội: chờ số liệu để nút không đổi dưới con trỏ.
    if (recent.data ? stats.loading && !stats.data : recent.loading) return <Skeleton className="m-5 h-48" />
    if (recent.data) return <FirstStep noJobs={stats.data?.tracked_jobs === 0} />
    return (
      <ErrorState
        message={`Chưa tải được hồ sơ gần đây. ${errorMessage(recent.error)}`}
        onRetry={() => {
          recentHeadingRef.current?.focus()
          recent.reload()
        }}
      />
    )
  }

  const total = recent.data?.pagination.total_items

  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-on-primary-soft">
            <Icon name="waving_hand" className="text-[20px]" />
          </span>
          <div className="min-w-0 wrap-anywhere">
            <h2 className="font-heading text-base font-semibold">
              Chào {session.user.full_name}, hành trình tìm việc tuần này của bạn
            </h2>
            <p className="text-[13px]/[18px] text-ink-2">Xem nhanh cơ hội đang theo dõi và tiến trình các hồ sơ của bạn.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="secondary">
            <Link to="/jobs?new=1">Lưu cơ hội mới</Link>
          </Button>
          <Button asChild>
            <Link to="/applications?new=1">
              <Icon name="add" />
              Tạo hồ sơ ứng tuyển
            </Link>
          </Button>
        </div>
      </section>

      <p role="status" className="sr-only">
        {(stats.loading || recent.loading) && 'Đang tải trang tổng quan...'}
      </p>

      <section aria-busy={stats.loading}>
        <h2 ref={statsHeadingRef} tabIndex={-1} className="sr-only">
          Số liệu tìm việc
        </h2>
        {renderStats()}
      </section>

      <section aria-busy={recent.loading} className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border px-5 py-4">
          <h2 ref={recentHeadingRef} tabIndex={-1} className="font-heading text-base font-semibold outline-none">
            Hồ sơ ứng tuyển gần đây
          </h2>
          <Link to="/applications" className="text-xs font-medium text-primary tabular-nums hover:underline">
            {total ? `Xem toàn bộ ${total} hồ sơ` : 'Xem toàn bộ'}
          </Link>
        </div>
        {renderRecent()}
      </section>
    </>
  )
}

function FirstStep({ noJobs }: { noJobs: boolean }) {
  return noJobs ? (
    <EmptyState
      icon="bookmark_add"
      message="Bước đầu tiên: lưu một cơ hội bạn quan tâm, rồi tạo hồ sơ ứng tuyển cho cơ hội đó."
      action={
        <Button asChild>
          <Link to="/jobs?new=1">Lưu cơ hội đầu tiên</Link>
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon="description"
      message="Bạn chưa có hồ sơ ứng tuyển nào. Tạo hồ sơ đầu tiên từ một cơ hội đã lưu."
      action={
        <Button asChild>
          <Link to="/applications?new=1">Tạo hồ sơ đầu tiên</Link>
        </Button>
      }
    />
  )
}
