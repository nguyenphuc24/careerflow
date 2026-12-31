import { Tabs } from 'radix-ui'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import type { ApplicationList, ApplicationStatus } from '../api/applications'
import { errorMessage } from '../api/http'
import { useGet } from '../api/useGet'
import { ApplicationBoard } from '../components/applications/ApplicationBoard'
import type { DetailLink } from '../components/applications/ApplicationCard'
import { ApplicationDialog } from '../components/applications/ApplicationDialog'
import { ActiveFilters, FilterMenu, rangeMessage } from '../components/applications/ApplicationFilters'
import { ApplicationTable } from '../components/applications/ApplicationTable'
import { ApplicationDetail } from '../components/applications/detail/ApplicationDetail'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { Icon } from '../components/ui/Icon'
import { Pagination } from '../components/ui/Pagination'
import { SearchBox } from '../components/ui/SearchBox'
import { SegmentedTabs } from '../components/ui/SegmentedTabs'
import { Select } from '../components/ui/Select'
import { Skeleton } from '../components/ui/Skeleton'
import {
  applicationListPath,
  applicationSorts,
  filterParams,
  isRangeReversed,
  readApplicationParams,
  type ApplicationFilters,
} from '../lib/applications'
import { notifyChanged, useChanged } from '../lib/changed'
import { applicationStatuses } from '../lib/status'

const viewTabs = [
  { value: 'list', label: 'Danh sách', icon: 'view_list' },
  { value: 'category', label: 'Phân loại', icon: 'view_kanban' },
]
const statusTabs = [
  { value: 'all', label: 'Tất cả' },
  ...Object.entries(applicationStatuses).map(([value, { label }]) => ({ value, label })),
]

export function Applications() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { view, page, filters, isNew, newJobId, detailId } = readApplicationParams(params)
  const rangeReversed = isRangeReversed(filters)
  // Chỉ lấy tổng số: cho dòng đếm trên đầu và để biết cả bảng có trống không.
  // Khoảng ngày ngược thì backend trả 422 nên không gửi đi.
  const summary = useGet<ApplicationList>(
    applicationListPath(rangeReversed ? { ...filters, appliedFrom: '', appliedTo: '' } : filters, 1, 1),
  )
  useChanged(summary.reload)
  const [createStatus, setCreateStatus] = useState<ApplicationStatus>()
  const openerRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const goingBack = useRef(false)

  // Nơi đang giữ focus, ví dụ thẻ đã mở khung chi tiết, có thể mất khi cột tải lại xong: đưa focus về tiêu đề.
  useEffect(() => {
    if (detailId || !contentRef.current) return
    const observer = new MutationObserver(() => {
      if (!openerRef.current || openerRef.current.isConnected) return
      openerRef.current = null
      if (document.activeElement === document.body) headingRef.current?.focus({ preventScroll: true })
    })
    observer.observe(contentRef.current, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [detailId])

  const total = summary.data?.pagination.total_items
  const { q, status, companyId, jobId, appliedFrom, appliedTo, archived } = filters
  const filtered = Boolean(q || status || companyId || jobId || appliedFrom || appliedTo)
  const dialogStatus = createStatus ?? (isNew ? 'preparing' : undefined)

  function openDialog(next: ApplicationStatus, opener: HTMLElement) {
    openerRef.current = opener
    setCreateStatus(next)
  }

  function closeDialog() {
    setCreateStatus(undefined)
    // Tham số của link mở dialog; giữ lại thì tải lại trang sẽ mở dialog lần nữa.
    if (isNew) setParams(withParams({ new: null, job_id: null }), { replace: true })
  }

  const detailLink: DetailLink = (id) => ({
    to: { search: `?${withParams({ application_id: id })}` },
    // Mục lịch sử ngay trước là danh sách, nên đóng khung là quay lại. Mở ở thẻ mới thì không có state này.
    state: { fromList: true },
    onClick: (event) => {
      openerRef.current = event.currentTarget
    },
  })

  function closeDetail() {
    // Có thể chạy sau khi gửi xong: trang đã đóng thì bỏ qua, còn mở thì đọc URL hiện tại thay cho `params` lúc bấm.
    const current = new URLSearchParams(window.location.search)
    if (!headingRef.current || !current.has('application_id')) return
    // URL đã đổi từ lúc mở (ví dụ ô tìm vừa cập nhật) thì mục trước có bộ lọc cũ, không quay lại.
    if (location.state?.fromList && window.location.search === location.search) {
      // Quay lại chạy bất đồng bộ: bấm Esc hai lần liền không được lùi hai trang.
      if (goingBack.current) return
      goingBack.current = true
      window.addEventListener('popstate', () => (goingBack.current = false), { once: true })
      return void navigate(-1)
    }
    current.delete('application_id')
    setParams(current, { replace: true })
  }

  function returnFocus() {
    const opener = openerRef.current
    // Giữ vị trí cuộn của danh sách.
    ;(opener?.isConnected ? opener : headingRef.current)?.focus({ preventScroll: true })
  }

  function withParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    return next
  }

  const changeFilters = (changes: Record<string, string | null>, replace = false) =>
    setParams(withParams({ ...changes, page: null }), { replace })

  const changeList = (next: string) => changeFilters({ archived: next === 'archived' ? 'true' : null })

  /** Cho nút sẽ biến mất sau khi bấm: chuyển focus trước để không rơi về `body`. */
  function removeFilters(names: string[]) {
    headingRef.current?.focus()
    changeFilters(Object.fromEntries(names.map((name) => [name, null])))
  }

  const empty = filtered ? (
    <EmptyState
      icon="search_off"
      message={`Không có hồ sơ ${archived ? 'đã lưu trữ ' : ''}nào khớp với tìm kiếm và bộ lọc.`}
      action={
        <Button variant="secondary" onClick={() => removeFilters(filterParams)}>
          Xoá bộ lọc
        </Button>
      }
    />
  ) : archived ? (
    <EmptyState
      icon="inventory_2"
      message="Chưa có hồ sơ nào được lưu trữ."
      action={
        <Button variant="secondary" onClick={() => removeFilters(['archived'])}>
          Xem hồ sơ đang theo dõi
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon="description"
      message="Bạn chưa có hồ sơ ứng tuyển nào. Tạo hồ sơ đầu tiên để theo dõi tiến trình."
      action={<Button onClick={(event) => openDialog('preparing', event.currentTarget)}>Tạo hồ sơ đầu tiên</Button>}
    />
  )

  function renderContent() {
    if (rangeReversed) {
      return (
        <div role="alert">
          <EmptyState
            icon="event_busy"
            message={`${rangeMessage} Sửa lại trong Bộ lọc hoặc xoá khoảng ngày.`}
            action={
              <Button variant="secondary" onClick={() => removeFilters(['applied_from', 'applied_to'])}>
                Xoá khoảng ngày
              </Button>
            }
          />
        </div>
      )
    }
    if (view === 'list') {
      return (
        <ListView
          filters={filters}
          page={page}
          empty={empty}
          detailLink={detailLink}
          pageSearch={(next) => `?${withParams({ page: String(next) })}`}
          onPageChange={(next) => {
            setParams(withParams({ page: String(next) }))
            window.scrollTo(0, 0)
          }}
          onRetry={() => {
            headingRef.current?.focus()
            summary.reload()
          }}
        />
      )
    }
    if (!summary.loading && total === 0) return empty
    return (
      <ApplicationBoard
        filters={filters}
        onCreate={openDialog}
        detailLink={detailLink}
        onShowAll={(next) => {
          headingRef.current?.focus()
          changeFilters({ view: 'list', status: next })
        }}
        onHeadingFocus={() => {
          openerRef.current = document.activeElement as HTMLElement | null
        }}
        onRetry={summary.reload}
      />
    )
  }

  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card px-5 py-4">
        <div className="flex items-center gap-3">
          <Icon name="work" className="text-[20px] text-ink-2" />
          <h2 ref={headingRef} tabIndex={-1} className="font-heading text-base font-semibold outline-none">
            Hồ sơ bạn đã ứng tuyển
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <p role="status" className="text-[13px]/[18px] text-muted tabular-nums">
            {summary.loading && <span className="sr-only">Đang tải hồ sơ...</span>}
            {!rangeReversed && total !== undefined && `${total} hồ sơ ${filtered ? 'phù hợp' : archived ? 'đã lưu trữ' : 'đã tạo'}`}
          </p>
          {!rangeReversed && !summary.loading && summary.error !== undefined && (
            <p role="alert" className="flex flex-wrap items-center gap-2 text-[13px]/[18px] text-error">
              Chưa tải được tổng số hồ sơ.
              <Button
                variant="secondary"
                onClick={() => {
                  headingRef.current?.focus()
                  summary.reload()
                }}
              >
                Tải lại tổng số
              </Button>
            </p>
          )}
          <Button onClick={(event) => openDialog('preparing', event.currentTarget)}>
            <Icon name="add" />
            Tạo hồ sơ mới
          </Button>
        </div>
      </section>

      <Tabs.Root
        value={status ?? 'all'}
        onValueChange={(next) => changeFilters({ status: next === 'all' ? null : next })}
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <div className="px-4 pt-4">
          <SegmentedTabs label="Lọc trạng thái hồ sơ" items={statusTabs} />
        </div>
        <Tabs.Content value={status ?? 'all'} tabIndex={-1} className="outline-none">
          <Tabs.Root value={view} onValueChange={(next) => setParams(withParams({ view: next, page: null }))}>
            <div className="flex flex-col gap-3 border-b border-border p-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <SearchBox
                  label="Tìm hồ sơ theo công ty hoặc vị trí"
                  placeholder="Tìm công ty, vị trí..."
                  value={q}
                  onSearch={(next) => setParams(withParams({ q: next, page: null }), { replace: true })}
                />
                <Select
                  label="Sắp xếp"
                  value={filters.sort}
                  options={applicationSorts}
                  onChange={(sort) => changeFilters({ sort })}
                />
                <FilterMenu filters={filters} onChange={changeFilters} />
                <Select
                  label="Danh sách hồ sơ"
                  value={archived ? 'archived' : 'active'}
                  options={{ active: 'Đang theo dõi', archived: 'Đã lưu trữ' }}
                  onChange={changeList}
                />
                {!archived && <SegmentedTabs label="Cách hiển thị" items={viewTabs} />}
              </div>
              <ActiveFilters filters={filters} onChange={(changes) => removeFilters(Object.keys(changes))} />
            </div>
            <Tabs.Content ref={contentRef} value={view} tabIndex={-1} className="outline-none">
              {renderContent()}
            </Tabs.Content>
          </Tabs.Root>
        </Tabs.Content>
      </Tabs.Root>

      {detailId && !dialogStatus && (
        <ApplicationDetail
          id={detailId}
          onClose={closeDetail}
          onReturnFocus={returnFocus}
          onChanged={notifyChanged}
        />
      )}
      {dialogStatus && (
        <ApplicationDialog
          status={dialogStatus}
          jobId={newJobId}
          onClose={closeDialog}
          onReturnFocus={returnFocus}
          onDone={closeDialog}
          onLeave={() => setCreateStatus(undefined)}
        />
      )}
    </>
  )
}

type ListViewProps = {
  filters: ApplicationFilters
  page: number
  empty: ReactNode
  detailLink: DetailLink
  pageSearch: (page: number) => string
  onPageChange: (page: number) => void
  /** Chạy trước khi tải lại, lúc nút "Thử lại" sắp biến mất. */
  onRetry: () => void
}

function ListView({ filters, page, empty, detailLink, pageSearch, onPageChange, onRetry }: ListViewProps) {
  const { data: list, error, loading, reload } = useGet<ApplicationList>(applicationListPath(filters, page))
  useChanged(reload)

  const isEmpty = !list?.data.length
  if (loading && isEmpty) return <Skeleton className="m-4 h-64" />
  if (!list) {
    return (
      <ErrorState
        message={errorMessage(error)}
        onRetry={() => {
          onRetry()
          reload()
        }}
      />
    )
  }
  const { total_pages } = list.pagination
  // Trang vượt trang cuối: do URL, hoặc danh sách vừa ngắn lại.
  if (isEmpty && total_pages > 0 && page > total_pages) {
    return <Navigate to={{ search: pageSearch(total_pages) }} replace />
  }
  if (isEmpty) return empty
  return (
    <div aria-busy={loading} className={`transition-opacity ${loading ? 'opacity-60' : ''}`}>
      <ApplicationTable applications={list.data} detailLink={detailLink} />
      {total_pages > 1 && (
        <div className="border-t border-border p-4">
          <Pagination page={page} totalPages={total_pages} onPageChange={onPageChange} />
        </div>
      )}
    </div>
  )
}
