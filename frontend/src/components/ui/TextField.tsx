import { useId, useState, type ComponentProps } from 'react'
import { controlProps, Field } from './Field'
import { Icon } from './Icon'

type TextFieldProps = ComponentProps<'input'> & { label: string; icon?: string; error?: string }

/** Ô nhập có nhãn, icon (nếu có) và dòng lỗi. `type="password"` có thêm nút hiện mật khẩu. */
export function TextField({ label, icon, error, type = 'text', ...props }: TextFieldProps) {
  const id = useId()
  const [revealed, setRevealed] = useState(false)
  const isPassword = type === 'password'

  return (
    <Field id={id} label={label} error={error}>
      <div className="relative">
        {icon && (
          <Icon
            name={icon}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-muted"
          />
        )}
        <input
          type={revealed ? 'text' : type}
          {...controlProps(id, error, `${icon ? 'pl-9' : 'pl-3'} ${isPassword ? 'pr-10' : 'pr-3'}`)}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={`${revealed ? 'Ẩn' : 'Hiện'} ${label.toLowerCase()}`}
            onClick={() => setRevealed(!revealed)}
            className="absolute top-1/2 right-1.5 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-sm text-muted transition-colors hover:text-ink"
          >
            <Icon name={revealed ? 'visibility_off' : 'visibility'} />
          </button>
        )}
      </div>
    </Field>
  )
}
