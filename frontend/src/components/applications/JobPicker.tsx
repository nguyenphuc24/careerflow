import { useState } from 'react'
import { errorMessage } from '../../api/http'
import type { Job, JobList } from '../../api/jobs'
import { useGet } from '../../api/useGet'
import { Button } from '../ui/Button'
import { SearchBox } from '../ui/SearchBox'

/** Ô tìm kèm danh sách cơ hội đã lưu để chọn một. */
export function JobPicker({ onPick }: { onPick: (job: Job) => void }) {
  const [q, setQ] = useState('')
  const { data: list, error, loading, reload } = useGet<JobList>(`/jobs${q && `?${new URLSearchParams({ q })}`}`)
  const rest = list ? list.pagination.total_items - list.data.length : 0

  return (
    <div
      className="flex flex-col gap-2"
      // Enter ở ô tìm không gửi form chứa nó.
      onKeyDown={(event) => event.key === 'Enter' && event.target instanceof HTMLInputElement && event.preventDefault()}
    >
      <SearchBox value={q} onSearch={setQ} label="Tìm cơ hội đã lưu" placeholder="Tìm vị trí, công ty..." />
      <p role="status" className="text-[13px]/[18px] wrap-anywhere text-muted empty:hidden">
        {loading && !list && 'Đang tải cơ hội...'}
        {!loading &&
          list?.data.length === 0 &&
          (q
            ? `Không tìm thấy cơ hội nào khớp với “${q}”.`
            : 'Bạn chưa lưu cơ hội nào. Chọn “Nhập cơ hội mới” để điền trực tiếp.')}
      </p>
      {!loading && !list && (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-[13px]/[18px] text-error">
          {errorMessage(error)}
          <Button variant="secondary" onClick={reload}>
            Thử lại
          </Button>
        </div>
      )}
      {list && list.data.length > 0 && (
        <ul
          aria-busy={loading}
          className={`max-h-52 divide-y divide-border overflow-y-auto rounded-md border border-border transition-opacity ${loading ? 'opacity-60' : ''}`}
        >
          {list.data.map((job) => (
            <li key={job.id}>
              <button
                type="button"
                onClick={() => onPick(job)}
                className="block w-full px-3 py-2 text-left text-[13px]/[18px] wrap-anywhere -outline-offset-2 transition-colors hover:bg-subtle"
              >
                <span className="block font-medium">{job.title}</span>
                <span className="text-muted">{job.company.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {rest > 0 && <p className="text-[13px]/[18px] text-muted">Còn {rest} cơ hội khác, gõ để tìm.</p>}
    </div>
  )
}
