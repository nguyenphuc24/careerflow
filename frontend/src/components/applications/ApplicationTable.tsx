import { Link } from 'react-router'
import type { Application } from '../../api/applications'
import { formatDate } from '../../lib/date'
import { applicationStatuses } from '../../lib/status'
import { Avatar } from '../ui/Avatar'
import { StatusPill } from '../ui/StatusPill'
import type { DetailLink } from './ApplicationCard'

const headings = ['Công ty', 'Vị trí ứng tuyển', 'Mức lương', 'Ngày ứng tuyển', 'Phiên bản CV', 'Giai đoạn']

type ApplicationTableProps = { applications: Application[]; detailLink: DetailLink }

export function ApplicationTable({ applications, detailLink }: ApplicationTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left">
        <thead className="border-b border-border text-xs text-muted">
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="px-3 py-3 font-medium whitespace-nowrap first:pl-5 last:pr-5">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="stagger divide-y divide-border">
          {applications.map(({ id, company, job, applied_on, cv_version, status }) => (
            <tr key={id} className="relative transition-colors hover:bg-subtle">
              <td className="min-w-50 py-3.5 pr-3 pl-5">
                <div className="flex items-center gap-3">
                  <Avatar id={company.id} name={company.name} className="size-8 text-sm" />
                  <div className="min-w-0 wrap-anywhere">
                    {/* Vùng bấm phủ cả dòng, bàn phím chỉ dừng ở một link. */}
                    <Link
                      {...detailLink(id)}
                      aria-label={`${company.name}, ${job.title}: xem chi tiết hồ sơ`}
                      className="font-heading font-semibold after:absolute after:inset-0"
                    >
                      {company.name}
                    </Link>
                    {company.location && <p className="text-[13px]/[18px] text-muted">{company.location}</p>}
                  </div>
                </div>
              </td>
              <td className="min-w-40 px-3 py-3.5 wrap-anywhere text-ink-2">{job.title}</td>
              <td className="min-w-28 px-3 py-3.5 wrap-anywhere text-ink-2 tabular-nums">{job.salary}</td>
              <td className="px-3 py-3.5 whitespace-nowrap text-ink-2 tabular-nums">
                {applied_on && formatDate(applied_on)}
              </td>
              <td className="min-w-36 px-3 py-3.5 font-mono text-xs font-medium wrap-anywhere text-ink-2">
                {cv_version}
              </td>
              <td className="py-3.5 pr-5 pl-3 whitespace-nowrap">
                <StatusPill {...applicationStatuses[status]} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
