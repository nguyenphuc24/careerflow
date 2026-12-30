import { Tabs } from 'radix-ui'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import type { CompanyList } from '../api/companies'
import { errorMessage } from '../api/http'
import { useGet } from '../api/useGet'
import { CompanyDialog } from '../components/companies/CompanyDialog'
import { CompanyGrid, CompanyGroups, CompanyTable } from '../components/companies/CompanyViews'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { Icon } from '../components/ui/Icon'
import { Pagination } from '../components/ui/Pagination'
import { SegmentedTabs } from '../components/ui/SegmentedTabs'
import { Select } from '../components/ui/Select'
import { Skeleton } from '../components/ui/Skeleton'
import { companyListPath, companySorts, readCompanyParams } from '../lib/companies'
import { toast } from '../lib/toast'

const views = {
  grid: { label: 'Thẻ', icon: 'grid_view', Component: CompanyGrid },
  list: { label: 'Danh sách', icon: 'view_list', Component: CompanyTable },
  category: { label: 'Phân loại', icon: 'category', Component: CompanyGroups },
}
const viewTabs = Object.entries(views).map(([value, { label, icon }]) => ({ value, label, icon }))

export function Companies() {
  const [params, setParams] = useSearchParams()
  const { view, sort, page, q } = readCompanyParams(params)
  const { data: list, error, loading, reload } = useGet<CompanyList>(companyListPath({ q, sort, page }))
  const [dialog, setDialog] = useState<{ companyId?: string }>()
  const openerRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Nút đã mở dialog có thể mất sau khi danh sách tải lại, ví dụ vừa lưu trữ: đưa focus về tiêu đề.
  useEffect(() => {
    if (dialog || !openerRef.current || openerRef.current.isConnected) return
    openerRef.current = null
    if (document.activeElement === document.body) headingRef.current?.focus()
  }, [list, error, loading, dialog])

  function openDialog(opener: HTMLElement, companyId?: string) {
    openerRef.current = opener
    setDialog({ companyId })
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

  function changeView(next: string) {
    // Vào hoặc ra khỏi Phân loại là đổi cách sắp xếp, nên về trang 1.
    const sortChanged = (view === 'category') !== (next === 'category')
    setParams(withParams(sortChanged ? { view: next, page: null } : { view: next }))
  }

  function changePage(next: number) {
    setParams(withParams({ page: String(next) }))
    window.scrollTo(0, 0)
  }

  function renderList() {
    const isEmpty = !list?.data.length
    if (loading && isEmpty) return <CompanySkeleton />
    if (!list) return <ErrorState message={errorMessage(error)} onRetry={() => focusHeadingThen(reload)} />

    const { total_pages } = list.pagination
    // Trang vượt trang cuối: do URL, hoặc vừa lưu trữ mục cuối của trang cuối.
    if (!loading && isEmpty && total_pages > 0 && page > total_pages) {
      return <Navigate to={{ search: `?${withParams({ page: String(total_pages) })}` }} replace />
    }
    if (isEmpty && q) {
      return (
        <EmptyState
          icon="search_off"
          message={`Không tìm thấy công ty nào có tên chứa “${q}”.`}
          action={
            <Button variant="secondary" onClick={() => focusHeadingThen(() => setParams(withParams({ q: null, page: null })))}>
              Xoá tìm kiếm
            </Button>
          }
        />
      )
    }
    if (isEmpty) {
      return (
        <EmptyState
          icon="apartment"
          message="Bạn chưa lưu công ty nào. Thêm công ty đầu tiên bạn quan tâm."
          action={<Button onClick={(event) => openDialog(event.currentTarget)}>Thêm công ty</Button>}
        />
      )
    }

    const { Component } = views[view]
    return (
      <div aria-busy={loading} className={`flex flex-col gap-5 transition-opacity ${loading ? 'opacity-60' : ''}`}>
        <Component companies={list.data} onEdit={(company, opener) => openDialog(opener, company.id)} />
        <Pagination page={page} totalPages={total_pages} onPageChange={changePage} />
      </div>
    )
  }

  return (
    <Tabs.Root value={view} onValueChange={changeView} className="flex flex-col gap-5">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card px-5 py-4">
        <div className="flex items-center gap-3">
          <Icon name="apartment" className="text-[20px] text-ink-2" />
          <h2 ref={headingRef} tabIndex={-1} className="font-heading text-base font-semibold outline-none">
            Danh sách công ty quan tâm
          </h2>
        </div>
        <div className="flex max-w-full flex-wrap items-center gap-3">
          <SegmentedTabs label="Cách hiển thị" items={viewTabs} />
          <Button onClick={(event) => openDialog(event.currentTarget)}>
            <Icon name="add" />
            Thêm công ty
          </Button>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchBox
          value={q}
          onSearch={(next) => setParams(withParams({ q: next, page: null }), { replace: true })}
        />
        <Select
          label="Sắp xếp"
          value={sort}
          options={companySorts}
          disabled={view === 'category'}
          onChange={(next) => setParams(withParams({ sort: next, page: null }))}
        />
      </div>

      <p role="status" className="sr-only">
        {loading ? 'Đang tải danh sách công ty...' : list && `${list.pagination.total_items} công ty`}
      </p>
      <Tabs.Content value={view}>{renderList()}</Tabs.Content>

      {dialog && (
        <CompanyDialog
          companyId={dialog.companyId}
          onClose={() => setDialog(undefined)}
          onReturnFocus={returnFocus}
          onStale={reload}
          onDone={(message) => {
            setDialog(undefined)
            toast(message)
            reload()
          }}
        />
      )}
    </Tabs.Root>
  )
}

type SearchBoxProps = { value: string; onSearch: (q: string) => void }

/** Ô tìm giữ chữ đang gõ và chỉ báo ra ngoài khi ngừng gõ 300ms. */
function SearchBox({ value, onSearch }: SearchBoxProps) {
  const [text, setText] = useState(value)
  const [previous, setPrevious] = useState(value)
  const [sent, setSent] = useState(value)

  // URL đổi không phải do ô này gửi (Back, xoá tìm kiếm) thì chép vào ô; do ô này gửi thì giữ chữ đang gõ tiếp.
  if (value !== previous) {
    setPrevious(value)
    if (value !== sent) {
      setText(value)
      setSent(value)
    }
  }

  const search = useEffectEvent((next: string) => {
    setSent(next)
    onSearch(next)
  })

  useEffect(() => {
    const next = text.trim()
    if (next === value) return
    const timer = setTimeout(() => search(next), 300)
    return () => clearTimeout(timer)
  }, [text, value])

  return (
    <div className="relative w-full sm:w-64">
      <Icon
        name="search"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-muted"
      />
      <input
        type="search"
        aria-label="Tìm công ty theo tên"
        placeholder="Tìm theo tên công ty..."
        maxLength={200}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="block w-full rounded-md border border-border bg-card py-2 pr-3 pl-9 text-[13px]/[20px] outline-none placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary"
      />
    </div>
  )
}

function CompanySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <Skeleton key={item} className="h-48" />
      ))}
    </div>
  )
}
