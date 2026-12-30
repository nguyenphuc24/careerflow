type IconProps = { name: string; className?: string }

/** Material Symbols, luôn mang tính trang trí: nhãn đặt ở phần tử chứa icon. */
export function Icon({ name, className = 'text-[18px]' }: IconProps) {
  return (
    <span
      aria-hidden="true"
      translate="no"
      className={`material-symbols-outlined size-[1em] shrink-0 overflow-hidden ${className}`}
    >
      {name}
    </span>
  )
}
