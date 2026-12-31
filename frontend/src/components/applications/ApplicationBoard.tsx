import { useEffect, useRef, useState } from 'react'
import {
  changeApplicationStatus,
  type Application,
  type ApplicationList,
  type ApplicationStatus,
} from '../../api/applications'
import { sessionToast } from '../../api/auth'
import { errorMessage } from '../../api/http'
import { useGet } from '../../api/useGet'
import { isStale, statusErrorMessage } from '../../lib/applicationDetail'
import { applicationListPath, type ApplicationFilters } from '../../lib/applications'
import { notifyChanged, useChanged } from '../../lib/changed'
import { applicationStatuses } from '../../lib/status'
import { applyMoves, lastSettled, settleMove, type StatusMove } from '../../lib/statusMoves'
import { Button } from '../ui/Button'
import { ErrorState } from '../ui/ErrorState'
import { Icon } from '../ui/Icon'
import { Skeleton } from '../ui/Skeleton'
import { ApplicationCard, type DetailLink } from './ApplicationCard'

type BoardActions = {
  /** Mở dialog tạo hồ sơ với trạng thái của cột. */
  onCreate: (status: ApplicationStatus, opener: HTMLElement) => void
  /** Xem hết hồ sơ của một trạng thái ở chế độ Danh sách. */
  onShowAll: (status: ApplicationStatus) => void
  /** Chạy khi một cột được thử lại, để tải lại cả tổng số. */
  onRetry: () => void
  /** Chạy khi đầu cột vừa nhận focus. Cột có thể mất nếu tải lại xong không còn hồ sơ nào. */
  onHeadingFocus: () => void
  detailLink: DetailLink
}

export function ApplicationBoard({ filters, ...actions }: BoardActions & { filters: ApplicationFilters }) {
  const statuses = filters.status ? [filters.status] : (Object.keys(applicationStatuses) as ApplicationStatus[])
  // Mỗi trạng thái và cách sắp xếp vẫn là cùng một tập hồ sơ.
  const scope = applicationListPath({ ...filters, status: undefined, sort: '-created_at' }, 1)
  const [moves, setMoves] = useState<StatusMove[]>([])
  const [dragged, setDragged] = useState<Application>()

  useEffect(() => {
    if (!dragged) return
    const stop = () => setDragged(undefined)
    // `dragend` không tới đây nếu thẻ đang kéo bị gỡ khi tải lại; đang kéo thì không có `pointermove`.
    window.addEventListener('dragend', stop)
    window.addEventListener('pointermove', stop)
    return () => {
      window.removeEventListener('dragend', stop)
      window.removeEventListener('pointermove', stop)
    }
  }, [dragged])

  async function moveTo(application: Application, status: ApplicationStatus) {
    const notify = sessionToast()
    const name = `“${application.job.title}”`
    const move = { application: { ...application, status, updated_at: new Date().toISOString() }, scope }
    setMoves((current) => [...current, move])
    try {
      const updated = await changeApplicationStatus(application, status)
      setMoves((current) => settleMove(current, move, updated))
      notify(`Đã chuyển ${name} sang ${applicationStatuses[status].label}.`)
      // Cùng lượt với `settleMove`, để cột biết dữ liệu tải về sau đó đã có lần chuyển này.
      notifyChanged([application.status, status])
    } catch (error) {
      setMoves((current) => current.filter((item) => item !== move))
      notify(`${name}: ${statusErrorMessage(error)}`)
      if (isStale(error)) notifyChanged()
    }
  }

  return (
    // `relative` để chữ sr-only trong cột bị cắt theo khung này, không kéo giãn cả trang.
    <div className="relative flex gap-3.5 overflow-x-auto p-4">
      {statuses.map((status) => (
        <BoardColumn
          key={status}
          status={status}
          filters={filters}
          scope={scope}
          moves={moves}
          dragged={dragged}
          onDrag={setDragged}
          onMove={(application, next) => void moveTo(application, next)}
          {...actions}
        />
      ))}
    </div>
  )
}

const pageSize = 20
/** `page_size` lớn nhất contract cho phép. */
const maxPageSize = 100

type BoardColumnProps = BoardActions & {
  status: ApplicationStatus
  filters: ApplicationFilters
  /** Bộ lọc của cả bảng, không gồm trạng thái và cách sắp xếp. */
  scope: string
  moves: StatusMove[]
  /** Hồ sơ đang kéo. */
  dragged: Application | undefined
  onDrag: (application: Application | undefined) => void
  onMove: (application: Application, status: ApplicationStatus) => void
}

function BoardColumn(props: BoardColumnProps) {
  const { status, filters, scope, moves, dragged, onDrag, onMove, detailLink } = props
  const { onCreate, onShowAll, onRetry, onHeadingFocus } = props
  const listKey = applicationListPath({ ...filters, status }, 1)
  const [more, setMore] = useState({ listKey, size: pageSize })
  const size = more.listKey === listKey ? more.size : pageSize
  // "Xem thêm" lấy lại từ đầu với trang lớn hơn, nên không lặp hay sót hồ sơ khi dữ liệu dịch trang.
  const { data, error, loading, reload } = useGet<ApplicationList>(
    applicationListPath({ ...filters, status }, 1, size),
  )
  useChanged((statuses) => {
    if (!statuses || statuses.includes(status)) reload()
  })

  // Tải thêm hoặc tải lại bị lỗi thì vẫn giữ các thẻ đang có của cùng bộ lọc.
  const [kept, setKept] = useState<{ listKey: string; scope: string; list: ApplicationList; seen: number }>()
  if (!loading && data && data !== kept?.list) setKept({ listKey, scope, list: data, seen: lastSettled(moves) })
  const list = data ?? (kept?.listKey === listKey ? kept.list : undefined)
  // Cột vừa dựng lại sẽ tải dữ liệu mới, đã gồm các lần chuyển xong từ trước.
  const [seenAtMount] = useState(() => lastSettled(moves))
  const { applications, total } = applyMoves(list, moves, {
    status,
    // Đổi bộ lọc thì thẻ cũ còn hiện tới lúc tải xong.
    scope: list && kept ? kept.scope : scope,
    sort: filters.sort,
    seen: list && kept ? kept.seen : seenAtMount,
  })

  const receiving = dragged?.allowed_transitions.includes(status)
  const [over, setOver] = useState(false)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const askedMore = useRef(false)

  // "Xem thêm" mất đi khi đã tải hết: đưa focus về đầu cột.
  useEffect(() => {
    if (loading || !askedMore.current) return
    askedMore.current = false
    if (document.activeElement === document.body) headingRef.current?.focus({ preventScroll: true })
  }, [loading])

  /** Cho nút hoặc thẻ sắp mất: chuyển focus trước để không rơi về `body`. */
  function focusHeading() {
    headingRef.current?.focus({ preventScroll: true })
    onHeadingFocus()
  }

  function retry() {
    focusHeading()
    onRetry()
    reload()
  }

  const { label } = applicationStatuses[status]

  function renderRest() {
    if (!list) {
      return loading ? <Skeleton className="h-28" /> : <ErrorState message={errorMessage(error)} onRetry={retry} />
    }
    return (
      <>
        {total === 0 && <p className="py-6 text-center text-[13px]/[18px] text-muted">Chưa có hồ sơ</p>}
        {error !== undefined && !loading ? (
          <div role="alert" className="flex flex-col items-center gap-2 text-center text-[13px]/[18px] text-error">
            {errorMessage(error)}
            <Button variant="secondary" onClick={retry}>
              Thử lại
            </Button>
          </div>
        ) : (
          applications.length < total &&
          (size < maxPageSize ? (
            <Button
              variant="secondary"
              locked={loading}
              aria-label={`Xem thêm hồ sơ ${label}`}
              onClick={() => {
                askedMore.current = true
                setMore({ listKey, size: size + pageSize })
              }}
            >
              {loading ? 'Đang tải...' : 'Xem thêm'}
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => onShowAll(status)}>
              Xem tất cả ở Danh sách
            </Button>
          ))
        )}
      </>
    )
  }

  return (
    <section
      aria-label={label}
      aria-busy={loading}
      onDragOver={(event) => {
        // Không chặn mặc định thì trình duyệt không cho thả.
        if (!receiving) return
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
        setOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false)
      }}
      onDrop={(event) => {
        if (!dragged || !receiving) return
        event.preventDefault()
        setOver(false)
        onDrag(undefined)
        onMove(dragged, status)
      }}
      className={`flex min-h-110 w-66 shrink-0 flex-col gap-3 rounded-lg border p-3 transition-colors ${receiving ? 'border-primary' : 'border-border'} ${receiving && over ? 'bg-primary-soft' : 'bg-subtle'}`}
    >
      <div className="flex items-center justify-between gap-2 pl-1">
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="flex min-w-0 items-center gap-2 font-heading font-semibold outline-none"
        >
          {label}
          {list && (
            <span className="rounded-full border border-border px-2 font-body text-xs/[20px] font-medium text-ink-2 tabular-nums">
              {total}
              <span className="sr-only"> hồ sơ</span>
            </span>
          )}
        </h3>
        <button
          type="button"
          aria-label={`Thêm hồ sơ ${label}`}
          onClick={(event) => onCreate(status, event.currentTarget)}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-card hover:text-ink"
        >
          <Icon name="add" />
        </button>
      </div>
      <div className={`flex flex-col gap-3 transition-opacity ${loading && list ? 'opacity-60' : ''}`}>
        {applications.length > 0 && (
          <ul className="flex flex-col gap-3">
            {applications.map((application) => (
              <ApplicationCard
                key={application.id}
                application={application}
                detailLink={detailLink}
                pending={moves.some((move) => !move.settled && move.application.id === application.id)}
                dragging={dragged?.id === application.id}
                onDrag={onDrag}
                onMove={(next) => {
                  focusHeading()
                  onMove(application, next)
                }}
              />
            ))}
          </ul>
        )}
        {renderRest()}
      </div>
    </section>
  )
}
