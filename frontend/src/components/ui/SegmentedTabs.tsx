import { Tabs } from 'radix-ui'
import { Icon } from './Icon'

type SegmentedTabsProps = { label: string; items: { value: string; label: string; icon?: string }[] }

/** Thanh chọn của Radix Tabs, đặt trong `Tabs.Root`. */
export function SegmentedTabs({ label, items }: SegmentedTabsProps) {
  return (
    <Tabs.List
      aria-label={label}
      className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-md border border-border bg-subtle p-1"
    >
      {items.map((item) => (
        <Tabs.Trigger
          key={item.value}
          value={item.value}
          className="inline-flex shrink-0 items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-medium text-ink-2 transition-colors hover:text-ink data-[state=active]:bg-card data-[state=active]:text-ink"
        >
          {item.icon && <Icon name={item.icon} className="text-[16px]" />}
          {item.label}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  )
}
