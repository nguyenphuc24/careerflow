import type { ReactNode } from 'react'

type FieldProps = { id: string; label: string; error?: string; children: ReactNode }

/** Khung chung của ô nhập: nhãn ở trên, dòng lỗi ở dưới. */
export function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[13px]/[18px] text-error">
          {error}
        </p>
      )}
    </div>
  )
}

/** Thuộc tính chung của `input` và `textarea` nằm trong `Field`. */
export function controlProps(id: string, error: string | undefined, className: string) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    className: `block w-full rounded-md border bg-card py-2 text-[13px]/[20px] outline-none placeholder:text-muted read-only:bg-subtle read-only:text-ink-2 focus:border-primary focus:ring-1 focus:ring-primary ${error ? 'border-error' : 'border-border'} ${className}`,
  }
}
