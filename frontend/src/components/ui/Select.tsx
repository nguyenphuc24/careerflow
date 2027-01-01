import { Select as RadixSelect } from 'radix-ui'
import type { SyntheticEvent } from 'react'
import { Icon } from './Icon'

type SelectProps = {
  /** Để `label` của form trỏ tới. */
  id?: string
  /** Tên cho trình đọc màn hình. */
  label: string
  value: string
  options: Record<string, string>
  disabled?: boolean
  /** Không cho mở nhưng giữ focus, như `locked` của Button. */
  locked?: boolean
  onChange: (value: string) => void
}

export function Select({ id, label, value, options, disabled, locked, onChange }: SelectProps) {
  // Radix không mở khi sự kiện đã bị chặn.
  const block = locked ? (event: SyntheticEvent) => event.preventDefault() : undefined
  return (
    <RadixSelect.Root value={value} onValueChange={onChange} disabled={disabled}>
      <RadixSelect.Trigger
        id={id}
        aria-label={label}
        aria-disabled={locked || undefined}
        onPointerDown={block}
        onClick={block}
        onKeyDown={locked ? (event) => event.key !== 'Tab' && event.preventDefault() : undefined}
        className="inline-flex max-w-full items-center justify-between gap-2 rounded-md border border-border bg-card py-2 pr-2 pl-3 text-[13px]/[20px] outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      >
        <span className="min-w-0 truncate">
          <RadixSelect.Value />
        </span>
        <Icon name="expand_more" className="text-[18px] text-muted" />
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          className="pop-in z-50 max-h-(--radix-select-content-available-height) max-w-(--radix-select-content-available-width) min-w-(--radix-select-trigger-width) rounded-md border border-border bg-card p-1 shadow-lg"
        >
          <RadixSelect.Viewport>
            {Object.entries(options).map(([option, text]) => (
              <RadixSelect.Item
                key={option}
                value={option}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-sm px-2 py-1.5 text-[13px]/[20px] outline-none data-highlighted:bg-subtle"
              >
                <RadixSelect.ItemText>{text}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator>
                  <Icon name="check" className="block text-[16px] text-primary" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  )
}
