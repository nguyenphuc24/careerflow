import { Tabs } from 'radix-ui'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { sessionToast } from '../api/auth'
import { errorMessage } from '../api/http'
import { jobFiltersPath, restoreJob, type Job, type JobFilters, type JobList } from '../api/jobs'
import { restoreItem } from '../api/restore'
import { useGet } from '../api/useGet'
import type { RunProps } from '../components/jobs/ArchiveJob'
import { JobDialog } from '../components/jobs/JobDialog'
import { CompanyFilter, OptionFilter, StatusFilter } from '../components/jobs/JobFilterBar'
import { JobGrid, JobGroups, JobTable } from '../components/jobs/JobViews'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { Icon } from '../components/ui/Icon'
import { Pagination } from '../components/ui/Pagination'
import { SearchBox } from '../components/ui/SearchBox'
import { SegmentedTabs } from '../components/ui/SegmentedTabs'
import { Select } from '../components/ui/Select'
import { Skeleton } from '../components/ui/Skeleton'
import { useChanged } from '../lib/changed'
import { employmentTypes, jobListPath, jobName, readJobParams, type JobFilterName } from '../lib/jobs'
import { useRun } from '../lib/useRun'

const views = {
  grid: { label: 'Thẻ', icon: 'grid_view', Component: JobGrid },
  list: { label: 'Danh sách', icon: 'view_list', Component: JobTable },
  category: { label: 'Phân loại', icon: 'view_kanban', Component: JobGroups },
}
const viewTabs = Object.entries(views).map(([value, { label, icon }]) => ({ value, label, icon }))

const asOptions = (values: string[] = []) => Object.fromEntries(values.map((value) => [value, value]))

export function Jobs() {
  const [params, setParams] = useSearchParams()
  const { view, archived, page, filters } = readJobParams(params)
  const { data: list, error, loading, reload: reloadList } = useGet<JobList>(jobListPath({ page, archived, filters }))
  const {
    data: suggestions,
    error: suggestionsError,
    loading: suggestionsLoading,
    reload: reloadSuggestions,
  } = useGet<JobFilters>(jobFiltersPath)
  // Response có thể về khi trang đã đóng và người dùng đã đăng xuất.
  const [notify] = useState(sessionToast)
  const [openedDialog, setOpenedDialog] = useState<{ jobId?: string }>()
  const { pending, run } = useRun()
  const openerRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // `/jobs?new=1` mở sẵn dialog thêm, ví dụ từ trang tổng quan.
  const dialog = openedDialog ?? (params.get('new') === '1' ? {} : undefined)
  const dialogOpen = Boolean(dialog)
  const filterNames = (Object.keys(filters) as JobFilterName[]).filter((name) => filters[name])

  function reload() {
    reloadList()
    reloadSuggestions()
  }
  useChanged(reload)

  // Nút vừa bấm có thể mất sau khi danh sách tải lại, ví dụ vừa lưu trữ hoặc khôi phục: đưa focus về tiêu đề.
  useEffect(() => {
    if (loading || dialogOpen || !openerRef.current || openerRef.current.isConnected) return
    openerRef.current = null
    if (document.activeElement === document.body) headingRef.current?.focus()
  }, [list, error, loading, dialogOpen])

  function openDialog(opener: HTMLElement, jobId?: string) {
    openerRef.current = opener
    setOpenedDialog({ jobId })
  }

  function closeDialog() {
    setOpenedDialog(undefined)
    // Có thể chạy sau khi gửi xong: trang đã đóng thì bỏ qua, còn mở thì đọc URL hiện tại thay cho `params` lúc bấm.
    const current = new URLSearchParams(window.location.search)
    if (!headingRef.current || !current.has('new')) return
    current.delete('new')
    setParams(current, { replace: true })
  }

  function handleRestore(job: Job, opener: HTMLElement) {
    openerRef.current = opener
    void run(() => restoreItem(jobName(job), () => restoreJob(job.id)))
  }

  const handleArchived: RunProps['onDone'] = (message, action) => {
    // Nút đang focus nằm trong hộp xác nhận, sẽ mất cùng mục vừa lưu trữ.
    openerRef.current = document.activeElement as HTMLElement | null
    notify(message, action)
    reload()
  }

  function returnFocus() {
    const opener = openerRef.current
    ;(opener?.isConnected ? opener : headingRef.current)?.focus()
  }

  /** Cho nút sẽ biến mất sau khi bấm: chuyển focus trước để không rơi về `body`. */
  function focusHeadingThen(action: () => void) {
    headingRef.current?.focus()
    action()
  }

  function withParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    return next
  }

  function changeFilter(name: JobFilterName, value: string) {
    setParams(withParams({ [name]: value, page: null }))
  }

  function clearFilters() {
    setParams(withParams({ ...Object.fromEntries(filterNames.map((name) => [name, null])), page: null }))
  }

  function changeList(next: string) {
    setParams(withParams({ archived: next === 'archived' ? 'true' : null, page: null }))
  }

  function changePage(next: number) {
    setParams(withParams({ page: String(next) }))
    window.scrollTo(0, 0)
  }

  function renderList() {
    const isEmpty = !list?.data.length
    if (loading && isEmpty) return <JobSkeleton />
    if (!list) return <ErrorState message={errorMessage(error)} onRetry={() => focusHeadingThen(reload)} />

    const { total_pages } = list.pagination
    // Trang vượt trang cuối: do URL, hoặc vừa lưu trữ mục cuối của trang cuối.
    if (!loading && isEmpty && total_pages > 0 && page > total_pages) {
      return <Navigate to={{ search: `?${withParams({ page: String(total_pages) })}` }} replace />
    }
    if (isEmpty && filterNames.length > 0) {
      return (
        <EmptyState
          icon="search_off"
          message={`Không có cơ hội ${archived ? 'đã lưu trữ ' : ''}nào khớp với bộ lọc.`}
          action={
            <Button variant="secondary" onClick={() => focusHeadingThen(clearFilters)}>
              Xoá bộ lọc
            </Button>
          }
        />
      )
    }
    if (isEmpty && archived) {
      return (
        <EmptyState
          icon="inventory_2"
          message="Chưa có cơ hội nào được lưu trữ."
          action={
            <Button variant="secondary" onClick={() => focusHeadingThen(() => changeList('active'))}>
              Xem cơ hội đang theo dõi
            </Button>
          }
        />
      )
    }
    if (isEmpty) {
      return (
        <EmptyState
          icon="work"
          message="Bạn chưa lưu cơ hội nào. Lưu tin tuyển dụng đầu tiên bạn quan tâm."
          action={<Button onClick={(event) => openDialog(event.currentTarget)}>Lưu cơ hội mới</Button>}
        />
      )
    }

    const { Component } = views[view]
    return (
      <div aria-busy={loading} className={`flex flex-col gap-5 transition-opacity ${loading ? 'opacity-60' : ''}`}>
        <Component
          jobs={list.data}
          onEdit={(job, opener) => openDialog(opener, job.id)}
          onRestore={handleRestore}
          archive={{ pending: pending || loading, run, onDone: handleArchived }}
        />
        <Pagination page={page} totalPages={total_pages} onPageChange={changePage} />
      </div>
    )
  }

  const listLabel = archived ? 'đã lưu trữ' : filterNames.length > 0 ? 'khớp bộ lọc' : 'đang theo dõi'
  const count = list && `${list.pagination.total_items} cơ hội ${listLabel}`

  return (
    <Tabs.Root
      value={view}
      onValueChange={(next) => setParams(withParams({ view: next }))}
      className="flex flex-col gap-5"
    >
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card px-5 py-4">
        <div className="flex items-center gap-3">
          <Icon name="bookmark" className="text-[20px] text-ink-2" />
          <h2 ref={headingRef} tabIndex={-1} className="font-heading text-base font-semibold outline-none">
            Cơ hội thực tập &amp; việc làm đã lưu
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <p role="status" className="text-[13px]/[18px] text-muted tabular-nums">
            {loading ? <span className="sr-only">Đang tải danh sách cơ hội...</span> : count}
          </p>
          <Button onClick={(event) => openDialog(event.currentTarget)}>
            <Icon name="add" />
            Lưu cơ hội mới
          </Button>
        </div>
      </section>

      <section
        aria-label="Bộ lọc"
        className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StatusFilter value={filters.status} onChange={(next) => changeFilter('status', next)} />
          <div className="flex max-w-full flex-wrap items-center gap-2.5">
            <OptionFilter
              label="Địa điểm"
              allLabel="Tất cả địa điểm"
              value={filters.location}
              options={asOptions(suggestions?.locations)}
              onChange={(next) => changeFilter('location', next)}
            />
            <SegmentedTabs label="Cách hiển thị" items={viewTabs} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchBox
            label="Tìm cơ hội theo vị trí hoặc công ty"
            placeholder="Tìm theo vị trí, công ty..."
            value={filters.q}
            onSearch={(next) => setParams(withParams({ q: next, page: null }), { replace: true })}
          />
          <CompanyFilter
            value={filters.company_id}
            // Chọn hoặc bỏ công ty đều thay ô này bằng phần tử khác.
            onChange={(next) => focusHeadingThen(() => changeFilter('company_id', next))}
          />
          <OptionFilter
            label="Loại công việc"
            allLabel="Tất cả loại công việc"
            value={filters.employment_type}
            options={employmentTypes}
            onChange={(next) => changeFilter('employment_type', next)}
          />
          <OptionFilter
            label="Nguồn"
            allLabel="Tất cả nguồn"
            value={filters.source}
            options={asOptions(suggestions?.sources)}
            onChange={(next) => changeFilter('source', next)}
          />
          <Select
            label="Danh sách cơ hội"
            value={archived ? 'archived' : 'active'}
            options={{ active: 'Đang theo dõi', archived: 'Đã lưu trữ' }}
            onChange={changeList}
          />
        </div>
        {suggestionsError !== undefined && !suggestionsLoading && (
          <p role="alert" className="text-[13px]/[18px] text-error">
            Chưa tải được danh sách địa điểm và nguồn.{' '}
            <button
              type="button"
              aria-label="Thử lại tải địa điểm và nguồn"
              onClick={() => focusHeadingThen(reloadSuggestions)}
              className="font-medium text-primary hover:underline"
            >
              Thử lại
            </button>
          </p>
        )}
      </section>

      <Tabs.Content value={view}>{renderList()}</Tabs.Content>

      {dialog && (
        <JobDialog
          jobId={dialog.jobId}
          onClose={closeDialog}
          onReturnFocus={returnFocus}
          onStale={reload}
          onDone={(message, action) => {
            closeDialog()
            notify(message, action)
            reload()
          }}
        />
      )}
    </Tabs.Root>
  )
}

function JobSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <Skeleton key={item} className="h-56" />
      ))}
    </div>
  )
}
