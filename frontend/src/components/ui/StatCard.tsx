import { Icon } from './Icon'

type StatCardProps = {
  label: string
  value: number
  note?: string
  icon: string
  /** Class màu của icon, ví dụ `text-info`. */
  iconColor: string
}

export function StatCard({ label, value, note, icon, iconColor }: StatCardProps) {
  return (
    <div className="flex min-w-0 flex-col justify-between gap-3 rounded-lg border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-muted">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted">{label}</p>
        <Icon name={icon} className={`text-[20px] ${iconColor}`} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 tabular-nums">
        <p className="font-heading text-2xl font-bold">{value}</p>
        {note && <p className="text-xs font-medium text-ink-2">{note}</p>}
      </div>
    </div>
  )
}
