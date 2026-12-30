const colors = [
  'bg-primary-soft text-on-primary-soft',
  'bg-success-soft text-on-success-soft',
  'bg-warning-soft text-on-warning-soft',
  'bg-info-soft text-on-info-soft',
  'bg-danger-soft text-on-danger-soft',
]

type AvatarProps = { id: string; name: string; className: string }

/** Avatar chữ: màu chọn theo hash của `id`; kích thước và cỡ chữ đặt qua `className`. */
export function Avatar({ id, name, className }: AvatarProps) {
  const hash = [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 997, 0)
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-heading font-semibold ${colors[hash % colors.length]} ${className}`}
    >
      {[...name.trim()][0]?.toLocaleUpperCase('vi')}
    </span>
  )
}
