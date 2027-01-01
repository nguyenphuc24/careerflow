import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'

const variants = {
  primary: 'bg-primary text-white hover:opacity-95',
  secondary: 'border border-border bg-card text-ink hover:bg-subtle',
}

const sizes = {
  sm: 'gap-1.5 px-3.5 py-2 text-xs',
  /** Nút rộng hết khung, dùng cho form đăng nhập. */
  lg: 'gap-2.5 px-4 py-2.5 text-sm',
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  /** Áp kiểu nút lên phần tử con, dùng cho link. */
  asChild?: boolean
  /** Khoá nút nhưng giữ focus, khác với `disabled`: dùng khi nút có thể đang được focus lúc bị khoá. */
  locked?: boolean
}

export function Button({
  variant = 'primary',
  size = 'sm',
  asChild,
  locked,
  onClick,
  className = '',
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : 'button'
  return (
    <Component
      type={asChild ? undefined : 'button'}
      className={`inline-flex items-center justify-center rounded-md font-medium transition not-disabled:not-aria-disabled:active:scale-97 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      aria-disabled={locked || undefined}
      onClick={locked ? (event) => event.preventDefault() : onClick}
      {...props}
    />
  )
}
