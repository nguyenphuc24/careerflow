/** Khối giữ chỗ khi đang tải; kích thước đặt qua `className`. */
export function Skeleton({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg border border-border bg-subtle motion-reduce:animate-none ${className}`}
    />
  )
}
