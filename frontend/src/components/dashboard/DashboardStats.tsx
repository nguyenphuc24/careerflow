import type { Dashboard } from '../../api/dashboard'
import { StatCard } from '../ui/StatCard'

const percent = new Intl.NumberFormat('vi', { style: 'percent', maximumFractionDigits: 1 })

export function DashboardStats({ stats }: { stats: Dashboard }) {
  const { applications_applied: applied, applications_waiting: waiting } = stats
  return (
    <div className="stagger grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Cơ hội đang theo dõi"
        value={stats.tracked_jobs}
        note={`+${stats.tracked_jobs_this_week} tuần này`}
        icon="bookmark"
        iconColor="text-info"
      />
      <StatCard
        label="Hồ sơ đã ứng tuyển"
        value={applied}
        note={`${stats.companies_applied} công ty`}
        icon="work_history"
        iconColor="text-primary"
      />
      <StatCard
        label="Đang chờ phản hồi"
        value={waiting}
        note={applied > 0 ? `${percent.format(waiting / applied)} tổng số` : undefined}
        icon="hourglass_top"
        iconColor="text-pending"
      />
      <StatCard
        label="Đang ở vòng phỏng vấn"
        value={stats.applications_by_status.interview}
        icon="event_available"
        iconColor="text-success"
      />
    </div>
  )
}
