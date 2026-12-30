import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { googleStartUrl, login, register } from '../../api/auth'
import { ApiError, errorMessage } from '../../api/http'
import googleLogo from '../../assets/google.svg'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { TextField } from '../ui/TextField'

type AuthFormProps = {
  mode: 'login' | 'register'
  returnTo: string
  /** Thông báo có sẵn khi mở form, ví dụ lỗi từ Google. */
  notice?: string
  /** Email được giữ lại khi đổi tab. */
  email: string
  onEmailChange: (email: string) => void
}

type FieldErrors = Partial<Record<string, string>>

/** Giới hạn độ dài theo LoginRequest và RegisterRequest trong contract. */
function validate(mode: AuthFormProps['mode'], values: Record<string, string>) {
  // Contract đếm theo ký tự Unicode, `.length` đếm theo UTF-16.
  const length = (value: string) => [...value].length
  const errors: FieldErrors = {}

  if (!values.email) errors.email = 'Nhập email.'
  else if (length(values.email) > 254) errors.email = 'Email tối đa 254 ký tự.'
  else if (!/^[^\s@]+@[^\s@]+$/.test(values.email)) errors.email = 'Email chưa đúng, ví dụ ban@example.com.'

  if (!values.password) errors.password = 'Nhập mật khẩu.'
  else if (length(values.password) > 72) errors.password = 'Mật khẩu tối đa 72 ký tự.'

  if (mode === 'register') {
    if (!values.full_name) errors.full_name = 'Nhập họ và tên.'
    else if (length(values.full_name) > 100) errors.full_name = 'Họ và tên tối đa 100 ký tự.'
    if (values.password && length(values.password) < 8) errors.password = 'Mật khẩu cần ít nhất 8 ký tự.'
    if (!values.confirm) errors.confirm = 'Nhập lại mật khẩu.'
    else if (values.confirm !== values.password) errors.confirm = 'Mật khẩu nhập lại chưa khớp.'
  }
  return errors
}

export function AuthForm({ mode, returnTo, notice, email, onEmailChange }: AuthFormProps) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [message, setMessage] = useState(notice)
  const [pending, setPending] = useState(false)
  const submitting = useRef(false) // chặn ngay lần gửi thứ hai, trước khi nút kịp khoá
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return

    const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>
    values.email = values.email.trim()
    values.full_name = values.full_name?.trim()
    const invalid = validate(mode, values)
    setErrors(invalid)
    setMessage(undefined)
    if (Object.keys(invalid).length > 0) return

    submitting.current = true
    setPending(true)
    const credentials = { email: values.email, password: values.password }
    try {
      // Thành công thì phiên đổi trạng thái và trang Login tự chuyển hướng.
      if (mode === 'login') await login(credentials)
      else await register({ ...credentials, full_name: values.full_name })
    } catch (error) {
      setMessage(errorMessage(error))
      if (error instanceof ApiError) {
        setErrors(Object.fromEntries(error.fields.map((item) => [item.field, item.message])))
      }
    } finally {
      submitting.current = false
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {message && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[13px]/[18px] text-on-danger-soft">
          {message}
        </p>
      )}

      <Button asChild variant="secondary" size="lg">
        <a href={googleStartUrl(returnTo)}>
          <img src={googleLogo} alt="" width={18} height={18} />
          Tiếp tục với Google
        </a>
      </Button>

      <div className="flex items-center gap-3 text-xs font-medium text-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        hoặc dùng email
      </div>

      <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        {mode === 'register' && (
          <TextField
            label="Họ và tên"
            name="full_name"
            icon="person"
            autoComplete="name"
            required
            placeholder="Nguyễn Minh Anh"
            error={errors.full_name}
          />
        )}
        <TextField
          label="Email"
          name="email"
          type="email"
          icon="mail"
          autoComplete="email"
          required
          placeholder="ban@example.com"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          error={errors.email}
        />
        <TextField
          label="Mật khẩu"
          name="password"
          type="password"
          icon="lock"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          required
          placeholder={mode === 'login' ? 'Nhập mật khẩu' : 'Ít nhất 8 ký tự'}
          error={errors.password}
        />
        {mode === 'register' && (
          <TextField
            label="Xác nhận mật khẩu"
            name="confirm"
            type="password"
            icon="lock_reset"
            autoComplete="new-password"
            required
            placeholder="Nhập lại mật khẩu"
            error={errors.confirm}
          />
        )}
        <Button type="submit" size="lg" disabled={pending} className="mt-1">
          {pending ? 'Đang gửi...' : mode === 'login' ? 'Đăng nhập vào CareerFlow' : 'Tạo tài khoản CareerFlow'}
          <Icon name="arrow_forward" />
        </Button>
      </form>
    </div>
  )
}
