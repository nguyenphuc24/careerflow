import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Company } from '../../api/companies'
import { groupByIndustry, websiteHref } from '../../lib/companies'
import { Icon } from '../ui/Icon'

type ViewProps = { companies: Company[]; onEdit: (company: Company, opener: HTMLElement) => void }
type ItemProps = { company: Company; onEdit: ViewProps['onEdit'] }

export function CompanyGrid({ companies, onEdit }: ViewProps) {
  return (
    <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {companies.map((company) => (
        <li
          key={company.id}
          className="flex min-w-0 flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <CompanyAvatar company={company} className="size-10 text-base" />
              <div className="min-w-0 flex-1 wrap-anywhere">
                <h3 className="font-heading text-base font-semibold">{company.name}</h3>
                <Subtitle parts={[company.industry, company.location]} />
              </div>
              <WebsiteLink company={company} />
            </div>
            {company.notes && (
              <p className="line-clamp-3 text-[13px]/[18px] wrap-anywhere text-ink-2">Ghi chú: {company.notes}</p>
            )}
            <p className="flex flex-wrap items-center gap-x-4 text-xs font-medium text-muted tabular-nums">
              <span>{company.job_count} cơ hội đã lưu</span>
              <span aria-hidden="true">·</span>
              <span>{company.application_count} hồ sơ ứng tuyển</span>
            </p>
          </div>
          <CompanyActions company={company} onEdit={onEdit} className="flex-wrap justify-between border-t border-border pt-3" />
        </li>
      ))}
    </ul>
  )
}

export function CompanyTable({ companies, onEdit }: ViewProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full min-w-[860px] text-left">
        <thead className="border-b border-border text-xs text-muted">
          <tr>
            <HeadCell>Công ty</HeadCell>
            <HeadCell>Lĩnh vực</HeadCell>
            <HeadCell>Địa điểm</HeadCell>
            <HeadCell>Cơ hội / Hồ sơ</HeadCell>
            <HeadCell className="text-right">Thao tác</HeadCell>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {companies.map((company) => (
            <tr key={company.id} className="transition-colors hover:bg-subtle">
              <td className="px-3 py-3.5">
                <div className="flex items-center gap-3">
                  <CompanyAvatar company={company} className="size-8 text-sm" />
                  <span className="font-heading font-semibold wrap-anywhere">{company.name}</span>
                  <WebsiteLink company={company} />
                </div>
              </td>
              <td className="px-3 py-3.5 wrap-anywhere text-ink-2">{company.industry}</td>
              <td className="px-3 py-3.5 wrap-anywhere text-muted">{company.location}</td>
              <td className="px-3 py-3.5 whitespace-nowrap text-ink-2 tabular-nums">
                <Counts company={company} />
              </td>
              <td className="px-3 py-3.5 whitespace-nowrap">
                <CompanyActions company={company} onEdit={onEdit} className="justify-end" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function CompanyGroups({ companies, onEdit }: ViewProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
      {groupByIndustry(companies).map(([industry, items]) => (
        <section key={industry} className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-card p-4">
          <h3 className="border-b border-border pb-2 font-heading font-semibold wrap-anywhere">{industry}</h3>
          <ul className="flex flex-col gap-3">
            {items.map((company) => (
              <li key={company.id} className="flex flex-col gap-2 rounded-md border border-border p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 font-heading font-semibold wrap-anywhere">{company.name}</span>
                  <span className="shrink-0 text-xs font-medium text-muted tabular-nums">
                    <Counts company={company} />
                  </span>
                </div>
                <CompanyActions company={company} onEdit={onEdit} className="flex-wrap" />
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

function Subtitle({ parts }: { parts: (string | null)[] }) {
  const text = parts.filter(Boolean).join(' · ')
  return text && <p className="text-[13px]/[18px] text-muted">{text}</p>
}

function Counts({ company }: { company: Company }) {
  return `${company.job_count} cơ hội · ${company.application_count} hồ sơ`
}

function CompanyActions({ company, onEdit, className = '' }: ItemProps & { className?: string }) {
  const search = `?company_id=${encodeURIComponent(company.id)}`
  return (
    <div className={`flex items-center gap-x-4 gap-y-2 text-xs font-medium ${className}`}>
      <Link to={{ pathname: '/jobs', search }} className="text-primary hover:underline">
        Xem cơ hội
      </Link>
      <Link to={{ pathname: '/applications', search }} className="text-primary hover:underline">
        Xem hồ sơ liên quan
      </Link>
      <button
        type="button"
        aria-label={`Chỉnh sửa ${company.name}`}
        onClick={(event) => onEdit(company, event.currentTarget)}
        className="text-ink-2 transition-colors hover:text-ink"
      >
        Chỉnh sửa
      </button>
    </div>
  )
}

function WebsiteLink({ company }: { company: Company }) {
  const href = websiteHref(company.website)
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Mở website của ${company.name} trong thẻ mới`}
      title={href}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink"
    >
      <Icon name="open_in_new" />
    </a>
  )
}

const avatarColors = [
  'bg-primary-soft text-on-primary-soft',
  'bg-success-soft text-on-success-soft',
  'bg-warning-soft text-on-warning-soft',
  'bg-info-soft text-on-info-soft',
  'bg-danger-soft text-on-danger-soft',
]

function CompanyAvatar({ company, className }: { company: Company; className: string }) {
  const hash = [...company.id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 997, 0)
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-heading font-semibold ${avatarColors[hash % avatarColors.length]} ${className}`}
    >
      {[...company.name.trim()][0]?.toLocaleUpperCase('vi')}
    </span>
  )
}
