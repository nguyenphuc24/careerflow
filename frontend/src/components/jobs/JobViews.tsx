import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import type { Job } from '../../api/jobs'
import { formatDate, isPastDate } from '../../lib/date'
import { websiteHref } from '../../lib/form'
import { employmentTypes, groupByStatus, jobName, jobStatuses } from '../../lib/jobs'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { StatusPill } from '../ui/StatusPill'
import { ArchiveJob, type RunProps } from './ArchiveJob'

type Actions = {
  onEdit: (job: Job, opener: HTMLElement) => void
  onRestore: (job: Job, opener: HTMLElement) => void
  /** Dùng cho nút lưu trữ và khôi phục; `pending` gồm cả lúc danh sách đang tải lại. */
  archive: RunProps
}
type ViewProps = Actions & { jobs: Job[] }

const linkClass = 'text-primary hover:underline'
const textButtonClass =
  'text-ink-2 transition hover:text-ink aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

export function JobGrid({ jobs, ...actions }: ViewProps) {
  return (
    <ul className="stagger grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => (
        <li
          key={job.id}
          className="flex min-w-0 flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-muted"
        >
          <div className="flex flex-col gap-3">
            {/* Nhãn trạng thái dài thì xuống dòng, không bóp tên. */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 basis-36 items-center gap-3">
                <Avatar id={job.company.id} name={job.company.name} className="size-9 text-sm" />
                <div className="min-w-0 wrap-anywhere">
                  <h3 className="font-heading text-base font-semibold">{jobName(job)}</h3>
                  <p className="text-[13px]/[18px] text-muted">{place(job)}</p>
                </div>
              </div>
              <StatusPill {...jobStatuses[job.status]} />
            </div>
            {job.description && (
              <p className="line-clamp-3 text-[13px]/[18px] wrap-anywhere text-ink-2">{job.description}</p>
            )}
            <Deadline job={job} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-3 text-xs font-medium">
            <SecondaryActions job={job} {...actions} />
            <MainAction job={job} {...actions} filled />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function JobTable({ jobs, ...actions }: ViewProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full min-w-[860px] text-left">
        <thead className="border-b border-border text-xs text-muted">
          <tr>
            <HeadCell className="min-w-60">Vị trí &amp; Công ty</HeadCell>
            <HeadCell className="min-w-40">Địa điểm</HeadCell>
            <HeadCell>Hạn nộp</HeadCell>
            <HeadCell>Trạng thái</HeadCell>
            <HeadCell className="text-right">Thao tác</HeadCell>
          </tr>
        </thead>
        <tbody className="stagger divide-y divide-border">
          {jobs.map((job) => (
            <tr key={job.id} className="transition-colors hover:bg-subtle">
              <td className="px-3 py-3.5 font-heading font-semibold wrap-anywhere">{jobName(job)}</td>
              <td className="px-3 py-3.5 wrap-anywhere text-ink-2">{place(job)}</td>
              <td className="px-3 py-3.5 font-mono text-xs font-medium whitespace-nowrap text-muted tabular-nums">
                {job.deadline && formatDate(job.deadline)}
              </td>
              <td className="px-3 py-3.5">
                <StatusPill {...jobStatuses[job.status]} />
              </td>
              <td className="px-3 py-3.5 whitespace-nowrap">
                <div className="flex items-center justify-end gap-4 text-xs font-medium">
                  <SecondaryActions job={job} {...actions} />
                  <MainAction job={job} {...actions} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function JobGroups({ jobs, ...actions }: ViewProps) {
  return (
    <div className="stagger grid grid-cols-1 items-start gap-5 md:grid-cols-2">
      {groupByStatus(jobs).map(({ status, items }) => (
        <section key={status} className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-2">
            <h3 className="font-heading font-semibold">{jobStatuses[status].label}</h3>
            <span aria-hidden="true" className={`size-2 rounded-full ${jobStatuses[status].dot}`} />
          </div>
          <ul className="flex flex-col gap-3">
            {items.map((job) => (
              <li key={job.id} className="flex flex-col gap-2 rounded-md border border-border p-3">
                <p className="font-heading font-semibold wrap-anywhere">{jobName(job)}</p>
                <Deadline job={job} />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
                  <SecondaryActions job={job} {...actions} />
                  <MainAction job={job} {...actions} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function HeadCell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <th scope="col" className={`px-3 py-3 font-medium ${className}`}>
      {children}
    </th>
  )
}

function place({ location, employment_type }: Job) {
  return [location, employment_type && employmentTypes[employment_type]].filter(Boolean).join(' · ')
}

function Deadline({ job: { deadline } }: { job: Job }) {
  if (!deadline) return null
  return (
    <p className="font-mono text-xs font-medium text-muted tabular-nums">
      {isPastDate(deadline) ? 'Đã đóng' : 'Hạn nộp'}: {formatDate(deadline)}
    </p>
  )
}

function SecondaryActions({ job, onEdit }: Actions & { job: Job }) {
  const href = websiteHref(job.url)
  return (
    <div className="flex items-center gap-4">
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={href}
          aria-label={`Xem tin gốc của ${jobName(job)} trong thẻ mới`}
          className={linkClass}
        >
          Xem tin gốc
        </a>
      )}
      {!job.archived_at && (
        <button
          type="button"
          aria-label={`Chỉnh sửa ${jobName(job)}`}
          onClick={(event) => onEdit(job, event.currentTarget)}
          className={textButtonClass}
        >
          Chỉnh sửa
        </button>
      )}
    </div>
  )
}

/** Khôi phục, lưu trữ hoặc tạo hồ sơ, tuỳ cơ hội. `filled` là kiểu nút của thẻ, còn lại là dạng chữ. */
function MainAction({ job, onRestore, archive, filled }: Actions & { job: Job; filled?: boolean }) {
  const name = jobName(job)
  if (job.archived_at) {
    const props = {
      'aria-label': `Khôi phục ${name}`,
      onClick: (event: MouseEvent<HTMLButtonElement>) => !archive.pending && onRestore(job, event.currentTarget),
      children: 'Khôi phục',
    }
    // Không dùng `disabled` để nút giữ focus khi khôi phục lỗi.
    return filled ? (
      <Button variant="secondary" locked={archive.pending} {...props} />
    ) : (
      <button type="button" aria-disabled={archive.pending || undefined} className={textButtonClass} {...props} />
    )
  }
  if (job.status === 'expired' || job.status === 'not_interested') {
    const label = `Lưu trữ ${name}`
    return (
      <ArchiveJob
        job={job}
        {...archive}
        trigger={
          filled ? (
            <Button variant="secondary" aria-label={label} locked={archive.pending}>
              Lưu trữ
            </Button>
          ) : (
            <button
              type="button"
              aria-label={label}
              aria-disabled={archive.pending || undefined}
              className={textButtonClass}
            >
              Lưu trữ
            </button>
          )
        }
      />
    )
  }
  const link = (
    <Link
      to={{ pathname: '/applications', search: `?new=1&job_id=${encodeURIComponent(job.id)}` }}
      aria-label={`Tạo hồ sơ cho ${name}`}
      className={filled ? undefined : linkClass}
    >
      Tạo hồ sơ
    </Link>
  )
  return filled ? <Button asChild>{link}</Button> : link
}
