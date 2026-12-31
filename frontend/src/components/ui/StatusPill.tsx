/** `dot` là class màu của chấm, ví dụ `bg-info`. */
type StatusPillProps = { label: string; dot: string }

export function StatusPill({ label, dot }: StatusPillProps) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium whitespace-nowrap">
      <span aria-hidden="true" className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  )
}
