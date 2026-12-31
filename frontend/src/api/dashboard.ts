import type { ApplicationStatus } from './applications'

export type Dashboard = {
  tracked_jobs: number
  tracked_jobs_this_week: number
  applications_applied: number
  companies_applied: number
  applications_waiting: number
  applications_by_status: Record<ApplicationStatus, number>
}
