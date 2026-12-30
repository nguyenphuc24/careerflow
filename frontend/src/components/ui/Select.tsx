import { Select as RadixSelect } from 'radix-ui'
import { Icon } from './Icon'

type SelectProps = {
  /** Tên cho trình đọc màn hình. */
  label: string
  value: string
  options: Record<string, string>
  disabled?: boolean
  onChange: (value: string) => void
}

export function Select({ label, value, options, disabled, onChange }: SelectProps) {
  return (
    <RadixSelect.Root value={value} onValueChange={onChange} disabled={disabled}>
      <RadixSelect.Trigger
        aria-label={label}
        className="inline-flex items-center justify-between gap-2 rounded-md border border-border bg-card py-2 pr-2 pl-3 text-[13px]/[20px] outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RadixSelect.Value />
        <Icon name="expand_more" className="text-[18px] text-muted" />
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          className="z-50 min-w-(--radix-select-trigger-width) rounded-md border border-border bg-card p-1 shadow-lg"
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
