import { Fragment, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type DragEvent } from 'react'
import { flushSync } from 'react-dom'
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
import { applyMoves, applyOrder, lastSettled, settleMove, type StatusMove } from '../../lib/statusMoves'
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

/** Chỗ thẻ đang kéo sẽ nằm nếu thả ra. */
type Slot = {
  status: ApplicationStatus
  index: number
  /** Thứ tự cả cột sau khi thả. Không có: để cột tự sắp xếp. */
  order?: { listKey: string; ids: string[] }
}

type Drag = {
  application: Application
  height: number
  /** Chỗ cũ, để thẻ quay về khi không thả vào cột nào. */
  origin: Slot
  slot: Slot
}

// Ảnh trong suốt thay cho hình mờ mà trình duyệt tự vẽ khi kéo. Tạo sẵn vì ảnh phải tải xong trước khi kéo.
const blankImage = new Image()
blankImage.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

const motion = () => ({
  duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 150,
  easing: 'ease-out',
})

export function ApplicationBoard({ filters, ...actions }: BoardActions & { filters: ApplicationFilters }) {
  const statuses = filters.status ? [filters.status] : (Object.keys(applicationStatuses) as ApplicationStatus[])
  // Mỗi trạng thái và cách sắp xếp vẫn là cùng một tập hồ sơ.
  const scope = applicationListPath({ ...filters, status: undefined, sort: '-created_at' }, 1)
  const [moves, setMoves] = useState<StatusMove[]>([])
  const [drag, setDrag] = useState<Drag>()
  // shortcut: thứ tự tự đặt mất khi rời bảng hoặc tải lại trang, lưu qua API khi AR-13 có trong contract.
  const [orders, setOrders] = useState<Record<string, string[] | undefined>>({})
  const boardRef = useRef<HTMLDivElement>(null)
  /** Bản sao của thẻ, đi theo con trỏ. */
  const ghostRef = useRef<HTMLElement>(null)
  const grip = useRef({ x: 0, y: 0 })

  const dragging = drag !== undefined
  const onDragOver = useEffectEvent((event: globalThis.DragEvent) => {
    if (ghostRef.current) followPointer(ghostRef.current, event)
  })
  const onDragStop = useEffectEvent(() => land(false))
  useEffect(() => {
    if (!dragging) return
    const follow = (event: globalThis.DragEvent) => onDragOver(event)
    const stop = () => onDragStop()
    window.addEventListener('dragover', follow)
    // `dragend` không tới đây nếu thẻ đang kéo bị gỡ khi tải lại; đang kéo thì không có `pointermove`.
    window.addEventListener('dragend', stop)
    window.addEventListener('pointermove', stop)
    return () => {
      window.removeEventListener('dragover', follow)
      window.removeEventListener('dragend', stop)
      window.removeEventListener('pointermove', stop)
    }
  }, [dragging])
  useEffect(() => () => ghostRef.current?.remove(), [])

  function followPointer(ghost: HTMLElement, { clientX, clientY }: { clientX: number; clientY: number }) {
    ghost.style.translate = `${clientX - grip.current.x}px ${clientY - grip.current.y}px`
  }

  /** Nhấc thẻ lên. */
  function lift(application: Application, index: number, event: DragEvent<HTMLElement>) {
    // Thẻ trước còn đang hạ xuống.
    if (drag || ghostRef.current) return event.preventDefault()
    const card = event.currentTarget
    const { left, top, width, height } = card.getBoundingClientRect()
    grip.current = { x: event.clientX - left, y: event.clientY - top }
    event.dataTransfer.setDragImage(blankImage, 0, 0)

    const ghost = card.cloneNode(true) as HTMLElement
    ghost.inert = true
    ghost.classList.replace('relative', 'fixed')
    ghost.classList.add('top-0', 'left-0', 'z-50', 'pointer-events-none', 'shadow-lg')
    ghost.style.width = `${width}px`
    ghost.style.rotate = '2deg'
    ghost.style.transformOrigin = `${grip.current.x}px ${grip.current.y}px`
    followPointer(ghost, event)
    document.body.append(ghost)
    ghost.animate({ rotate: ['0deg', '2deg'], boxShadow: ['none', getComputedStyle(ghost).boxShadow] }, motion())
    ghostRef.current = ghost

    const origin = { status: application.status, index }
    // Chrome huỷ kéo nếu thẻ gốc bị ẩn ngay trong `dragstart`.
    setTimeout(() => setDrag({ application, height, origin, slot: origin }))
  }

  /** Hạ thẻ vào chỗ trống đang hiện, hoặc trả về chỗ cũ, rồi mới đổi dữ liệu. */
  function land(dropped: boolean) {
    const ghost = ghostRef.current
    if (!ghost || !drag) return
    ghostRef.current = null
    if (!dropped) flushSync(() => setDrag({ ...drag, slot: drag.origin }))

    const finish = () => {
      ghost.remove()
      setDrag(undefined)
      if (!dropped) return
      const { application, slot } = drag
      const { order } = slot
      if (order) setOrders((current) => ({ ...current, [order.listKey]: order.ids }))
      // So với cột lúc nhấc: tab khác vừa đổi trạng thái thì thả tại chỗ không được đảo lại.
      if (slot.status === drag.origin.status) return
      const previous = order && orders[order.listKey]
      void moveTo(application, slot.status, () => {
        if (!order) return
        setOrders((current) => {
          const ids = current[order.listKey]
          // Cột đã được xếp lại trong lúc chờ: giữ thứ tự mới, chỉ bỏ thẻ bị từ chối.
          const restored = ids === order.ids ? previous : ids?.filter((id) => id !== application.id)
          return { ...current, [order.listKey]: restored }
        })
      })
    }
    const target = boardRef.current?.querySelector('[data-slot]')?.getBoundingClientRect()
    if (!target) return finish()
    const end = { translate: `${target.left}px ${target.top}px`, rotate: '0deg', boxShadow: 'none' }
    const timing = motion()
    ghost.animate(end, { ...timing, fill: 'forwards' })
    // Không chờ `onfinish`: trình duyệt ngừng vẽ thì sự kiện đó tới trễ, trạng thái mới chưa được gửi.
    setTimeout(finish, timing.duration)
  }

  function moveSlot(slot: Slot) {
    if (!drag || !ghostRef.current) return
    if (slot.status !== drag.slot.status || slot.index !== drag.slot.index) setDrag({ ...drag, slot })
  }

  /** `onReject` chạy khi backend từ chối, để trả thứ tự của cột đích về như trước lần thả. */
  async function moveTo(application: Application, status: ApplicationStatus, onReject?: () => void) {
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
      onReject?.()
      notify(`${name}: ${statusErrorMessage(error)}`)
      if (isStale(error)) notifyChanged()
    }
  }

  return (
    // `relative` để chữ sr-only trong cột bị cắt theo khung này, không kéo giãn cả trang.
    <div
      ref={boardRef}
      // Chỗ trống vừa hiện ngay dưới con trỏ: thả liền, chưa kịp có `dragover`, vẫn phải nhận.
      onDragEnter={(event) => drag && event.preventDefault()}
      onDragOver={(event) => {
        // Không chặn mặc định thì trình duyệt không cho thả. Thả ở khe giữa hai cột vẫn vào chỗ trống đang hiện.
        if (!drag) return
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
      }}
      onDragLeave={(event) => {
        if (drag && !event.currentTarget.contains(event.relatedTarget as Node | null)) moveSlot(drag.origin)
      }}
      onDrop={(event) => {
        if (!drag) return
        event.preventDefault()
        land(true)
      }}
      // Chặn chiều dọc: thẻ đang trượt tràn khỏi khung sẽ làm chớp thanh cuộn.
      className="relative flex gap-3.5 overflow-x-auto overflow-y-hidden p-4"
    >
      {statuses.map((status) => (
        <BoardColumn
          key={status}
          status={status}
          filters={filters}
          scope={scope}
          moves={moves}
          orders={orders}
          drag={drag}
          onLift={lift}
          onSlot={moveSlot}
          onOrder={(listKey, ids) => setOrders((current) => ({ ...current, [listKey]: ids }))}
          onDraggedUpdate={(application) => setDrag((current) => current && { ...current, application })}
          onMove={(application, next) => void moveTo(application, next)}
          {...actions}
        />
      ))}
    </div>
  )
}

/** Các thẻ đang hiện trong cột, không gồm chỗ trống và thẻ đang kéo. */
const cardElements = (list: HTMLElement | null) =>
  Array.from(list?.querySelectorAll<HTMLElement>(':scope > li:not([hidden], [data-slot])') ?? [])

const pageSize = 20
/** `page_size` lớn nhất contract cho phép. */
const maxPageSize = 100

type BoardColumnProps = BoardActions & {
  status: ApplicationStatus
  filters: ApplicationFilters
  /** Bộ lọc của cả bảng, không gồm trạng thái và cách sắp xếp. */
  scope: string
  moves: StatusMove[]
  /** Thứ tự thẻ người dùng đã đặt, theo đường dẫn danh sách của cột. */
  orders: Record<string, string[] | undefined>
  drag: Drag | undefined
  onLift: (application: Application, index: number, event: DragEvent<HTMLElement>) => void
  onSlot: (slot: Slot) => void
  onOrder: (listKey: string, ids: string[]) => void
  onDraggedUpdate: (application: Application) => void
  onMove: (application: Application, status: ApplicationStatus) => void
}

function BoardColumn(props: BoardColumnProps) {
  const { status, filters, scope, moves, orders, drag, onMove, detailLink } = props
  const { onLift, onSlot, onOrder, onDraggedUpdate, onCreate, onShowAll, onRetry, onHeadingFocus } = props
  const listKey = applicationListPath({ ...filters, status }, 1)
  const [more, setMore] = useState({ listKey, size: pageSize })
  // Thẻ vừa đặt có thể thuộc trang sau theo cách sắp xếp của backend, nên cột tự xếp thì tải hết mức.
  // shortcut: cột hơn 100 hồ sơ vẫn có thể mất thẻ vừa đặt, hết khi AR-13 có trong contract.
  const size = orders[listKey] ? maxPageSize : more.listKey === listKey ? more.size : pageSize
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
  const { applications: sorted, total } = applyMoves(list, moves, {
    status,
    // Đổi bộ lọc thì thẻ cũ còn hiện tới lúc tải xong.
    scope: list && kept ? kept.scope : scope,
    sort: filters.sort,
    seen: list && kept ? kept.seen : seenAtMount,
  })

  const applications = applyOrder(sorted, orders[listKey])

  const dragged = drag?.application
  const receiving = dragged?.allowed_transitions.includes(status)
  /** Các thẻ còn nằm trong cột khi đang kéo. */
  const resting = applications.filter(({ id }) => id !== dragged?.id)
  const slotIndex = drag?.slot.status === status ? drag.slot.index : undefined
  const slot = slotIndex !== undefined && (
    <li
      data-slot
      aria-hidden
      style={{ height: drag?.height }}
      className="shrink-0 rounded-lg border border-dashed border-primary bg-primary-soft"
    />
  )

  const cardsRef = useRef<HTMLUListElement>(null)
  const tops = useRef(new WeakMap<HTMLElement, number>())
  // Thẻ đổi chỗ thì trượt tới chỗ mới thay vì nhảy.
  useLayoutEffect(() => {
    // Thẻ đang kéo đã có bản sao hạ xuống tận nơi, hiện lại thì không trượt từ chỗ cũ.
    cardsRef.current?.querySelectorAll<HTMLElement>(':scope > li[hidden]').forEach((card) => tops.current.delete(card))
    for (const card of cardElements(cardsRef.current)) {
      const top = tops.current.get(card)
      if (top !== undefined && top !== card.offsetTop) {
        card.animate({ translate: [`0 ${top - card.offsetTop}px`, '0 0'] }, motion())
      }
      tops.current.set(card, card.offsetTop)
    }
  })

  function reorder(from: number, to: number) {
    const ids = applications.map(({ id }) => id)
    onOrder(listKey, ids.toSpliced(from, 1).toSpliced(to, 0, ids[from]))
  }

  function hover(event: DragEvent<HTMLElement>) {
    if (!drag) return
    if (!receiving && status !== drag.application.status) return onSlot(drag.origin)
    // `offsetTop` không tính phần đang trượt, nên chỗ trống không nhảy qua lại.
    const y = event.clientY - (cardsRef.current?.getBoundingClientRect().top ?? 0)
    const index = cardElements(cardsRef.current).filter((card) => card.offsetTop + card.offsetHeight / 2 < y).length
    const ids = resting.map(({ id }) => id).toSpliced(index, 0, drag.application.id)
    onSlot({ status, index, order: list && { listKey, ids } })
  }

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
        {total === 0 && !slot && <p className="py-6 text-center text-[13px]/[18px] text-muted">Chưa có hồ sơ</p>}
        {error !== undefined && !loading ? (
          <div role="alert" className="flex flex-col items-center gap-2 text-center text-[13px]/[18px] text-error">
            {errorMessage(error)}
            <Button variant="secondary" onClick={retry}>
              Thử lại
            </Button>
          </div>
        ) : (
          applications.length < total &&
          // Đang tải thì chưa biết còn thiếu hồ sơ hay không: giữ nút khoá.
          (loading || size < maxPageSize ? (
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
      onDragOver={hover}
      className={`flex min-h-110 w-66 shrink-0 flex-col gap-3 rounded-lg border p-3 transition-colors ${receiving ? 'border-primary' : 'border-border'} ${receiving && slot ? 'bg-primary-soft' : 'bg-subtle'}`}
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
      <div className={`flex flex-col gap-3 transition-opacity ${loading && list ? 'opacity-60 delay-300' : ''}`}>
        {(applications.length > 0 || slot) && (
          <ul ref={cardsRef} className="relative flex flex-col gap-3">
            {applications.map((application, index) => (
              <Fragment key={application.id}>
                {slotIndex !== undefined && resting[slotIndex]?.id === application.id && slot}
                <ApplicationCard
                  application={application}
                  detailLink={detailLink}
                  pending={moves.some((move) => !move.settled && move.application.id === application.id)}
                  dragging={dragged?.id === application.id}
                  onLift={(event) => onLift(application, index, event)}
                  onDraggedUpdate={onDraggedUpdate}
                  onUp={index > 0 ? () => reorder(index, index - 1) : undefined}
                  onDown={index < applications.length - 1 ? () => reorder(index, index + 1) : undefined}
                  onMove={(next) => {
                    focusHeading()
                    onMove(application, next)
                  }}
                />
              </Fragment>
            ))}
            {slotIndex !== undefined && slotIndex >= resting.length && slot}
          </ul>
        )}
        {renderRest()}
      </div>
    </section>
  )
}
