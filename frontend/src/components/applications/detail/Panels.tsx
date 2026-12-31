import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Application, ApplicationEvent } from '../../../api/applications'
import { companyPath, type Company } from '../../../api/companies'
import { errorMessage } from '../../../api/http'
import type { Job } from '../../../api/jobs'
import { useGet } from '../../../api/useGet'
import { applicationInputFields } from '../../../lib/applicationDetail'
import { formatDate } from '../../../lib/date'
import { websiteHref } from '../../../lib/form'
import { applicationStatuses } from '../../../lib/status'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorState } from '../../ui/ErrorState'
import { Skeleton } from '../../ui/Skeleton'

/** Phần của `useGet` mà một khối cần để hiện đủ các trạng thái. */
export type Query<T> = Pick<ReturnType<typeof useGet<T>>, 'data' | 'error' | 'loading' | 'reload'>

const linkClass = 'text-xs font-medium text-primary hover:underline'

export function PanelHeading({ children }: { children: ReactNode }) {
  return <h3 className="font-heading text-xl font-semibold">{children}</h3>
}

export function Overview({ application, job }: { application: Application; job: Query<Job> }) {
  const { applied_on, url } = application
  return (
    <>
      <PanelHeading>Mô tả công việc</PanelHeading>
      <JobDescription job={job} />
      <dl className="flex flex-col gap-3">
        <Detail label={applicationInputFields.applied_on.label}>{applied_on && formatDate(applied_on)}</Detail>
        <Detail label={applicationInputFields.url.label}>{url && <ExternalLink url={url} />}</Detail>
      </dl>
    </>
  )
}

function JobDescription({ job: { data, error, loading, reload } }: { job: Query<Job> }) {
  if (!data && loading) return <PanelSkeleton label="Đang tải mô tả công việc..." />
  if (!data) return <ErrorState message={errorMessage(error)} onRetry={reload} />
  if (data.description) return <p className="wrap-anywhere whitespace-pre-wrap text-ink-2">{data.description}</p>
  return (
    <div className="rounded-md border border-border bg-subtle">
      <EmptyState
        icon="fact_check"
        message="Cơ hội này chưa có mô tả. Thêm mô tả ở trang Cơ hội việc làm để chuẩn bị cho buổi phỏng vấn."
        action={
          <Button asChild>
            <Link to={{ pathname: '/jobs', search: `?company_id=${encodeURIComponent(data.company.id)}` }}>
              Mở cơ hội việc làm
            </Link>
          </Button>
        }
      />
    </div>
  )
}

export function CompanyInfo({ company: { id, name } }: { company: Application['company'] }) {
  const { data, error, loading, reload } = useGet<Company>(companyPath(id))
  return (
    <>
      <PanelHeading>Thông tin công ty</PanelHeading>
      {!data && loading ? (
        <PanelSkeleton label="Đang tải thông tin công ty..." />
      ) : !data ? (
        <ErrorState message={errorMessage(error)} onRetry={reload} />
      ) : (
        <dl className="flex flex-col gap-3">
          <Detail label="Tên công ty">{data.name}</Detail>
          <Detail label="Lĩnh vực">{data.industry}</Detail>
          <Detail label="Địa điểm">{data.location}</Detail>
          <Detail label="Website">{data.website && <ExternalLink url={data.website} />}</Detail>
          <Detail label="Ghi chú về công ty">{data.notes}</Detail>
        </dl>
      )}
      <Link to={{ pathname: '/companies', search: `?${new URLSearchParams({ q: name })}` }} className={linkClass}>
        Mở trang Công ty
      </Link>
    </>
  )
}

export function Documents({ application: { cv_version, documents } }: { application: Application }) {
  return (
    <>
      <PanelHeading>Tài liệu đã dùng</PanelHeading>
      <dl className="flex flex-col gap-3">
        <Detail label={applicationInputFields.cv_version.label}>
          {cv_version && <span className="font-mono text-xs font-medium">{cv_version}</span>}
        </Detail>
        <Detail label={applicationInputFields.documents.label}>{documents}</Detail>
      </dl>
    </>
  )
}

export function Timeline({ events: { data, error, loading, reload } }: { events: Query<{ data: ApplicationEvent[] }> }) {
  if (!data && loading) return <PanelSkeleton label="Đang tải dòng thời gian..." />
  if (!data) return <ErrorState message={errorMessage(error)} onRetry={reload} />
  return (
    <ol className="flex flex-col gap-3 border-l-2 border-border pl-4">
      {data.data.map(({ id, from_status, to_status, created_at }) => (
        <li key={id} className="relative rounded-md border border-border bg-subtle p-3">
          <span
            aria-hidden="true"
            className="absolute top-4 -left-[23px] size-2.5 rounded-full border-2 border-card bg-muted"
          />
          <p className="font-heading font-semibold">
            {from_status ? `Đã chuyển sang ${applicationStatuses[to_status].label}` : 'Đã tạo hồ sơ'}
          </p>
          <p className="text-[13px]/[18px] text-ink-2">
            {from_status
              ? `Trước đó: ${applicationStatuses[from_status].label}`
              : `Trạng thái ban đầu: ${applicationStatuses[to_status].label}`}
          </p>
          <p className="mt-1 text-[13px]/[18px] text-muted tabular-nums">
            <time dateTime={created_at}>{formatDate(created_at)}</time>
          </p>
        </li>
      ))}
    </ol>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="wrap-anywhere whitespace-pre-wrap tabular-nums">{children || 'Chưa có'}</dd>
    </div>
  )
}

/** Địa chỉ do người dùng nhập: không phải http hoặc https thì chỉ hiện chữ. */
function ExternalLink({ url }: { url: string }) {
  const href = websiteHref(url)
  if (!href) return url
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
      {url}
      <span className="sr-only"> (mở trong thẻ mới)</span>
    </a>
  )
}

function PanelSkeleton({ label }: { label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-40" />
    </div>
  )
}
