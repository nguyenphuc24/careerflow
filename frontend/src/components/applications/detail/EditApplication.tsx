import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { updateApplication, type Application, type ApplicationInput } from '../../../api/applications'
import { ApiError, errorMessage } from '../../../api/http'
import {
  applicationInputFields,
  hasDraft,
  isStale,
  parseApplicationEdit,
  type ApplicationInputField,
} from '../../../lib/applicationDetail'
import { formatDate } from '../../../lib/date'
import { useRun } from '../../../lib/useRun'
import { Button } from '../../ui/Button'
import { ConflictNotice } from '../../ui/ConflictNotice'
import { Dialog } from '../../ui/Dialog'
import { ErrorState } from '../../ui/ErrorState'
import { Skeleton } from '../../ui/Skeleton'
import { TextArea } from '../../ui/TextArea'
import { TextField } from '../../ui/TextField'
import { DiscardDialog } from './DiscardDialog'

type EditApplicationProps = {
  application: Application
  loading: boolean
  error: unknown
  /** Tải lại hồ sơ; kết quả về qua `application`, `loading` và `error`. */
  onReload: () => void
  /** Phần đã nhập nhưng không lưu được vì 409. Khung chi tiết giữ để hỏi lại khi đóng bằng Back. */
  unsaved?: Partial<ApplicationInput>
  /** Khung chi tiết gộp phần chưa lưu và tải lại hồ sơ. */
  onConflict: (changes: Partial<ApplicationInput>) => void
  onSaved: (application: Application) => void
  onClose: () => void
  onReturnFocus: () => void
}

export function EditApplication(props: EditApplicationProps) {
  const { application, loading, error, onReload, unsaved, onConflict, onSaved, onClose, onReturnFocus } = props
  // Form giữ bản lúc mở: hồ sơ tải lại phía sau không làm mất chữ đang gõ hay lách qua 409.
  const [base, setBase] = useState<Application | undefined>(application)
  const [asking, setAsking] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  const { pending, run } = useRun()

  if (!base && !loading && !error) setBase(application)

  function handleClose() {
    if (pending) return
    if (unsaved || (contentRef.current && hasDraft(contentRef.current))) setAsking(true)
    else onClose()
  }

  return (
    <Dialog title="Chỉnh sửa hồ sơ" onClose={handleClose} onReturnFocus={onReturnFocus}>
      <div ref={contentRef}>
        {base ? (
          <EditForm
            application={base}
            unsaved={unsaved}
            pending={pending}
            run={run}
            onSaved={onSaved}
            onConflict={(changes) => {
              setBase(undefined)
              onConflict(changes)
            }}
            onReload={onReload}
          />
        ) : loading ? (
          <div role="status">
            <span className="sr-only">Đang tải lại hồ sơ...</span>
            <Skeleton className="h-80" />
          </div>
        ) : (
          <ErrorState message={errorMessage(error)} onRetry={onReload} />
        )}
      </div>
      {asking && <DiscardDialog onKeep={() => setAsking(false)} onDiscard={onClose} />}
    </Dialog>
  )
}

type EditFormProps = Pick<EditApplicationProps, 'application' | 'unsaved' | 'onConflict' | 'onSaved' | 'onReload'> &
  ReturnType<typeof useRun>

/** ConflictNotice hiện nguyên giá trị nên đổi ngày sang dạng đọc được trước. */
const readable = <T extends Partial<ApplicationInput>>(input: T): T =>
  input.applied_on ? { ...input, applied_on: formatDate(input.applied_on) } : input

function EditForm({ application, unsaved, pending, run, onConflict, onSaved, onReload }: EditFormProps) {
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})
  const [message, setMessage] = useState<string>()
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const { body, errors: invalid } = parseApplicationEdit(new FormData(form))
    // Ngày gõ dở có giá trị rỗng, gửi đi sẽ xoá mất ngày đã lưu.
    if (form.querySelector<HTMLInputElement>('[name="applied_on"]')?.validity.badInput) {
      invalid.applied_on = 'Ngày ứng tuyển chưa hợp lệ.'
    }
    void run(async () => {
      setErrors(invalid)
      setMessage(undefined)
      if (Object.keys(invalid).length > 0) return
      try {
        onSaved(await updateApplication(application.id, { ...body, version: application.version }))
      } catch (error) {
        if (error instanceof ApiError && error.code === 'version_conflict') {
          const changes = Object.entries(body).filter(
            ([field, value]) => value !== application[field as ApplicationInputField],
          )
          return onConflict(Object.fromEntries(changes))
        }
        if (isStale(error)) onReload()
        setMessage(errorMessage(error))
        if (error instanceof ApiError) {
          setErrors(Object.fromEntries(error.fields.map((item) => [item.field, item.message])))
        }
      }
    })
  }

  const field = (name: ApplicationInputField) => ({
    name,
    label: applicationInputFields[name].label,
    defaultValue: application[name] ?? '',
    error: errors[name],
    readOnly: pending,
  })

  return (
    <form ref={formRef} data-draft noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      {unsaved && (
        <ConflictNotice
          subject="Hồ sơ này"
          fields={applicationInputFields}
          unsaved={readable(unsaved)}
          current={readable(application)}
        />
      )}
      <p className="text-[13px]/[18px] text-muted">Vị trí, công ty và mức lương sửa ở trang Cơ hội việc làm.</p>
      <TextField {...field('applied_on')} type="date" max="9999-12-31" autoFocus />
      {/* Tên ô theo parseApplicationForm dùng chung với form tạo hồ sơ. */}
      <TextField {...field('url')} name="application_url" icon="link" type="url" placeholder="https://" />
      <TextField {...field('cv_version')} icon="description" />
      <TextArea {...field('documents')} />
      {message && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[13px]/[18px] text-on-danger-soft">
          {message}
        </p>
      )}
      <Button type="submit" locked={pending} className="self-end">
        {pending ? 'Đang gửi...' : 'Lưu thay đổi'}
      </Button>
    </form>
  )
}
