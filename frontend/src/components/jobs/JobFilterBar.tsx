import { ToggleGroup } from 'radix-ui'
import { useId, useState } from 'react'
import { companyPath, type Company } from '../../api/companies'
import { useGet } from '../../api/useGet'
import { jobStatuses } from '../../lib/jobs'
import { Icon } from '../ui/Icon'
import { Select } from '../ui/Select'
import { isNotFound } from './ArchiveJob'
import { CompanyCombobox } from './CompanyCombobox'

type FilterProps = { value: string; onChange: (value: string) => void }

const statusOptions = [['all', 'Tất cả'], ...Object.entries(jobStatuses).map(([value, { label }]) => [value, label])]

/** Trông như SegmentedTabs nhưng là bộ lọc, không có khung nội dung riêng nên không dùng Tabs. */
export function StatusFilter({ value, onChange }: FilterProps) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label="Lọc theo trạng thái"
      value={value || 'all'}
      // Bấm lại mục đang chọn thì Radix trả chuỗi rỗng: giữ nguyên.
      onValueChange={(next) => next && onChange(next === 'all' ? '' : next)}
      className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-md border border-border bg-subtle p-1"
    >
      {statusOptions.map(([option, label]) => (
        <ToggleGroup.Item
          key={option}
          value={option}
          className="shrink-0 rounded-sm px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:text-ink data-[state=on]:bg-card data-[state=on]:text-ink"
        >
          {label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}

type OptionFilterProps = FilterProps & { label: string; allLabel: string; options: Record<string, string> }

// Radix không nhận giá trị rỗng. Một dấu cách không trùng với giá trị nào vì chữ người dùng nhập đã được cắt khoảng trắng.
const all = ' '

export function OptionFilter({ label, allLabel, value, options, onChange }: OptionFilterProps) {
  return (
    <Select
      label={label}
      value={value || all}
      // Giá trị trên URL có thể không còn trong danh sách gợi ý, vẫn phải hiện.
      options={{ [all]: allLabel, ...options, ...(value && !options[value] && { [value]: value }) }}
      onChange={(next) => onChange(next.trim())}
    />
  )
}

/** Chọn công ty để lọc; đang lọc thì hiện tên công ty và nút bỏ lọc. */
export function CompanyFilter({ value, onChange }: FilterProps) {
  const id = useId()
  const [text, setText] = useState('')
  if (value) return <SelectedCompany key={value} id={value} onClear={() => onChange('')} />
  return (
    <div className="w-full sm:w-48">
      <CompanyCombobox
        id={id}
        label="Lọc theo công ty"
        placeholder="Lọc theo công ty..."
        text={text}
        onTextChange={setText}
        onPick={(company) => {
          setText('')
          onChange(company.id)
        }}
        emptyMessage={(name) => `Không có công ty nào khớp “${name}”.`}
      />
    </div>
  )
}

function SelectedCompany({ id, onClear }: { id: string; onClear: () => void }) {
  const { data, error, loading } = useGet<Company>(companyPath(id))
  const name = data?.name ?? (loading ? 'đang tải...' : isNotFound(error) ? 'không còn tồn tại' : 'chưa tải được tên')
  return (
    <div className="inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-subtle py-1 pr-1 pl-3 text-[13px]/[20px]">
      <span className="min-w-0 truncate">Công ty: {name}</span>
      <button
        type="button"
        aria-label={`Bỏ lọc công ty ${data?.name ?? ''}`.trim()}
        onClick={onClear}
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-sm text-muted transition-colors hover:bg-card hover:text-ink"
      >
        <Icon name="close" />
      </button>
    </div>
  )
}
