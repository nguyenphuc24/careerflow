import { useEffect, useRef, useState, type RefObject, type SubmitEvent } from 'react'
import { setSessionUser, type User } from '../../api/auth'
import { ApiError, errorMessage } from '../../api/http'
import { updateMe, type ProfileInput } from '../../api/me'
import { useGet } from '../../api/useGet'
import { parseProfileForm, profileFields, type ProfileField } from '../../lib/profile'
import { toast } from '../../lib/toast'
import { useRun } from '../../lib/useRun'
import { Button } from '../ui/Button'
import { ConflictNotice } from '../ui/ConflictNotice'
import { ErrorState } from '../ui/ErrorState'
import { Skeleton } from '../ui/Skeleton'
import { TextField } from '../ui/TextField'

type EditProfileProps = {
  /** Nhận focus khi nút "Thử lại" biến mất. */
  headingRef: RefObject<HTMLElement | null>
}

/** Lấy bản mới nhất rồi mới cho sửa; gặp 409 thì lấy lại. */
export function EditProfile({ headingRef }: EditProfileProps) {
  const { data, error, loading, reload } = useGet<User>('/me')
  // Không lấy từ phiên: refresh token có thể đổi `version` ở đó khi form còn nội dung cũ, làm mất 409.
  const [saved, setSaved] = useState<User>()
  const [unsaved, setUnsaved] = useState<Partial<ProfileInput>>()

  useEffect(() => {
    if (data) setSessionUser(data)
  }, [data])

  if (loading) {
    return (
      <div role="status">
        <span className="sr-only">Đang tải hồ sơ...</span>
        <Skeleton className="h-46" />
      </div>
    )
  }
  const user = saved ?? data
  if (!user) {
    return (
      <ErrorState
        message={errorMessage(error)}
        onRetry={() => {
          headingRef.current?.focus()
          reload()
        }}
      />
    )
  }
  return (
    <ProfileForm
      user={user}
      unsaved={unsaved}
      onSaved={(next) => {
        setSaved(next)
        setUnsaved(undefined)
      }}
      onConflict={(changes) => {
        // Gộp để 409 lần sau không xoá phần chưa lưu của lần trước.
        setUnsaved((current) => ({ ...current, ...changes }))
        setSaved(undefined)
        reload()
      }}
    />
  )
}

type ProfileFormProps = {
  user: User
  /** Phần người dùng đã nhập nhưng không lưu được vì 409. */
  unsaved?: Partial<ProfileInput>
  onSaved: (user: User) => void
  onConflict: (changes: Partial<ProfileInput>) => void
}

function ProfileForm({ user, unsaved, onSaved, onConflict }: ProfileFormProps) {
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})
  const [message, setMessage] = useState<string>()
  const { pending, run } = useRun()
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const { body, errors: invalid } = parseProfileForm(new FormData(event.currentTarget))
    void run(async () => {
      setErrors(invalid)
      setMessage(undefined)
      if (Object.keys(invalid).length > 0) return
      try {
        onSaved(await updateMe({ ...body, version: user.version }))
        toast('Đã lưu thông tin cá nhân.')
      } catch (error) {
        // Người dùng đã sang trang khác nên không còn form để hiện lỗi.
        if (!formRef.current) return toast(`Chưa lưu được thông tin cá nhân. ${errorMessage(error)}`)
        if (error instanceof ApiError && error.code === 'version_conflict') {
          const changes = Object.entries(body).filter(([field, value]) => value !== user[field as ProfileField])
          return onConflict(Object.fromEntries(changes))
        }
        setMessage(errorMessage(error))
        if (error instanceof ApiError) {
          setErrors(Object.fromEntries(error.fields.map((item) => [item.field, item.message])))
        }
      }
    })
  }

  const field = (name: ProfileField) => ({
    name,
    label: profileFields[name].label,
    defaultValue: user[name] ?? '',
    error: errors[name],
  })

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      {unsaved && <ConflictNotice subject="Hồ sơ của bạn" fields={profileFields} unsaved={unsaved} current={user} />}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Sau 409 form được dựng lại, đưa focus về đây thay vì để mất. */}
        <TextField {...field('full_name')} autoComplete="name" required autoFocus={Boolean(unsaved)} />
        <TextField label="Email cá nhân" type="email" value={user.email} readOnly />
        <TextField {...field('phone')} type="tel" autoComplete="tel" />
        <TextField {...field('portfolio_url')} type="url" autoComplete="url" placeholder="https://" />
      </div>
      {message && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[13px]/[18px] text-on-danger-soft">
          {message}
        </p>
      )}
      <Button type="submit" locked={pending} className="self-end">
        {pending ? 'Đang gửi...' : 'Lưu thông tin cá nhân'}
      </Button>
    </form>
  )
}
