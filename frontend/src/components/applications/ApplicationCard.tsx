import { useEffect, useEffectEvent, useRef, type DragEvent } from 'react'
import { Link, type LinkProps } from 'react-router'
import type { Application, ApplicationStatus } from '../../api/applications'
import { formatDate } from '../../lib/date'
import { Avatar } from '../ui/Avatar'
import { Icon } from '../ui/Icon'
import { CardMenu } from './CardMenu'

/** Link mở khung chi tiết của một hồ sơ, giữ bộ lọc đang chọn. */
export type DetailLink = (id: string) => Pick<LinkProps, 'to' | 'state' | 'onClick'>

type ApplicationCardProps = {
  application: Application
  detailLink: DetailLink
  /** Đang gửi trạng thái mới: chưa chuyển tiếp được. */
  pending: boolean
  dragging: boolean
  onLift: (event: DragEvent<HTMLElement>) => void
  /** Thẻ đang kéo vừa có dữ liệu mới. */
  onDraggedUpdate: (application: Application) => void
  /** Đổi chỗ trong cột; không có khi thẻ đã ở đầu hoặc cuối. */
  onUp?: () => void
  onDown?: () => void
  onMove: (status: ApplicationStatus) => void
}

export function ApplicationCard({
  application,
  detailLink,
  pending,
  dragging,
  onLift,
  onDraggedUpdate,
  onUp,
  onDown,
  onMove,
}: ApplicationCardProps) {
  const { id, job, company, applied_on, allowed_transitions } = application
  const linkRef = useRef<HTMLAnchorElement>(null)

  // Tải lại giữa lúc kéo: thả thì gửi `version` mới nhất.
  const onUpdated = useEffectEvent((next: Application) => {
    if (dragging) onDraggedUpdate(next)
  })
  useEffect(() => onUpdated(application), [application])

  return (
    <li
      // Vẫn nằm trong trang để trình duyệt gửi `dragend`; bản sao đi theo con trỏ thay cho nó.
      hidden={dragging}
      draggable={!pending && allowed_transitions.length > 0}
      aria-busy={pending}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move'
        // Firefox cần có dữ liệu mới cho kéo; kiểu riêng để thả vào ô nhập không chèn chữ.
        event.dataTransfer.setData('application/x-nextoffer', '')
        onLift(event)
      }}
      className="relative flex flex-col gap-3 rounded-lg border border-border bg-card p-3.5 transition-colors hover:border-muted"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="min-w-0 font-heading font-semibold wrap-anywhere">
          {/* Vùng bấm phủ cả thẻ, bàn phím chỉ dừng ở một link. Link tự kéo được nên phải tắt để kéo cả thẻ. */}
          <Link
            {...detailLink(id)}
            ref={linkRef}
            draggable={false}
            aria-label={`${job.title}, ${company.name}: xem chi tiết hồ sơ`}
            className="after:absolute after:inset-0"
          >
            {job.title}
          </Link>
        </h4>
        <CardMenu
          application={application}
          pending={pending}
          // Qua link để đóng khung chi tiết thì focus về thẻ.
          onOpen={() => linkRef.current?.click()}
          onUp={onUp}
          onDown={onDown}
          onMove={onMove}
        />
      </div>
      <div className="flex items-center gap-2 text-[13px]/[18px] text-ink-2">
        <Avatar id={company.id} name={company.name} className="size-5 rounded-sm! text-[11px]" />
        <span className="min-w-0 wrap-anywhere">{company.name}</span>
      </div>
      <p className="flex items-center gap-1.5 text-[13px]/[18px] text-muted tabular-nums">
        <Icon name="calendar_today" className="text-[14px]" />
        {applied_on ? (
          <>
            <span className="sr-only">Ngày ứng tuyển:</span> {formatDate(applied_on)}
          </>
        ) : (
          'Chưa có ngày ứng tuyển'
        )}
      </p>
    </li>
  )
}
