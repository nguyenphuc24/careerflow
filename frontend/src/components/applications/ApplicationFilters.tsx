import { Popover } from 'radix-ui'
import { useId, useState } from 'react'
import { companyPath } from '../../api/companies'
import { jobPath } from '../../api/jobs'
import { useGet } from '../../api/useGet'
import { isNotFound } from '../../lib/applicationDetail'
import { isRangeReversed, type ApplicationFilters } from '../../lib/applications'
import { formatDate } from '../../lib/date'
import { CompanyCombobox } from '../jobs/CompanyCombobox'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { Icon } from '../ui/Icon'
import { TextField } from '../ui/TextField'

export const rangeMessage = 'Ngày bắt đầu đang sau ngày kết thúc.'

type FilterProps = {
  filters: ApplicationFilters
  /** Đổi tham số trên URL; null là bỏ. `replace`: không thêm mục lịch sử. */
  onChange: (changes: Record<string, string | null>, replace?: boolean) => void
}

/** Nút "Bộ lọc" với khoảng ngày ứng tuyển và công ty. */
export function FilterMenu({ filters, onChange }: FilterProps) {
  const [open, setOpen] = useState(false)
  const [company, setCompany] = useState('')
  const companyFieldId = useId()
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button variant="secondary">
          <Icon name="filter_list" />
          Bộ lọc
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label="Bộ lọc hồ sơ"
          align="end"
          sideOffset={4}
          collisionPadding={16}
          className="pop-in z-50 flex max-h-(--radix-popover-content-available-height) w-80 max-w-[calc(100vw-2rem)] flex-col gap-4 overflow-y-auto rounded-lg border border-border bg-card p-4 shadow-lg outline-none"
        >
          <DateFilter
            label="Ứng tuyển từ ngày"
            value={filters.appliedFrom}
            onChange={(applied_from) => onChange({ applied_from }, true)}
          />
          <DateFilter
            label="Đến ngày"
            value={filters.appliedTo}
            error={isRangeReversed(filters) ? rangeMessage : undefined}
            onChange={(applied_to) => onChange({ applied_to }, true)}
          />
          <Field id={companyFieldId} label="Công ty">
            <CompanyCombobox
              id={companyFieldId}
              placeholder="Tìm công ty đã lưu"
              text={company}
              onTextChange={setCompany}
              onPick={({ id }) => {
                setCompany('')
                setOpen(false)
                onChange({ company_id: id })
              }}
              emptyMessage={(text) => `Không có công ty nào khớp với “${text}”.`}
            />
          </Field>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

type DateFilterProps = { label: string; value: string; error?: string; onChange: (value: string) => void }

/** Ô ngày giữ phần đang gõ, chỉ báo ra ngoài khi ngày đã đủ hoặc đã xoá trống. */
function DateFilter({ label, value, error, onChange }: DateFilterProps) {
  const [text, setText] = useState(value)
  const [previous, setPrevious] = useState(value)
  if (value !== previous) {
    setPrevious(value)
    setText(value)
  }
  return (
    <TextField
      label={label}
      type="date"
      max="9999-12-31"
      value={text}
      error={error}
      onChange={({ target }) => {
        setText(target.value)
        // Gõ năm 2025 thì ô lần lượt có giá trị năm 0002, 0020, 0202.
        if (!target.validity.badInput && !target.value.startsWith('0')) onChange(target.value)
      }}
    />
  )
}

/** Các bộ lọc đang bật ngoài trạng thái và ô tìm, mỗi cái có nút bỏ. */
export function ActiveFilters({ filters, onChange }: FilterProps) {
  const { companyId, jobId, appliedFrom, appliedTo } = filters
  if (!companyId && !jobId && !appliedFrom && !appliedTo) return null

  const range = [appliedFrom && `từ ${formatDate(appliedFrom)}`, appliedTo && `đến ${formatDate(appliedTo)}`]
  return (
    <ul aria-label="Bộ lọc đang bật" className="flex flex-wrap items-center gap-2">
      {companyId && (
        <NamedChip key={companyId} prefix="Công ty" path={companyPath(companyId)} onRemove={() => onChange({ company_id: null })} />
      )}
      {jobId && <NamedChip key={jobId} prefix="Cơ hội" path={jobPath(jobId)} onRemove={() => onChange({ job_id: null })} />}
      {(appliedFrom || appliedTo) && (
        <Chip
          text={`Ứng tuyển ${range.filter(Boolean).join(' ')}`}
          onRemove={() => onChange({ applied_from: null, applied_to: null })}
        />
      )}
    </ul>
  )
}

type NamedChipProps = { prefix: string; path: string; onRemove: () => void }

/** URL chỉ có id nên phải lấy tên; không lấy được thì vẫn bỏ lọc được. */
function NamedChip({ prefix, path, onRemove }: NamedChipProps) {
  const { data, error, loading } = useGet<{ name?: string; title?: string }>(path)
  const name = data?.name ?? data?.title ?? (loading ? 'đang tải...' : isNotFound(error) ? 'không tìm thấy' : 'chưa tải được tên')
  return <Chip text={`${prefix}: ${name}`} onRemove={onRemove} />
}

function Chip({ text, onRemove }: { text: string; onRemove: () => void }) {
  return (
    <li className="inline-flex max-w-full items-center gap-1 rounded-md bg-primary-soft py-1 pr-1 pl-2.5 text-xs font-medium text-on-primary-soft tabular-nums">
      <span className="min-w-0 truncate" title={text}>
        {text}
      </span>
      <button
        type="button"
        aria-label={`Bỏ lọc ${text}`}
        onClick={onRemove}
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm transition-colors hover:bg-card"
      >
        <Icon name="close" className="text-[16px]" />
      </button>
    </li>
  )
}
