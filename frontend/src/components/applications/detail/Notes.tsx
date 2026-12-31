import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { applicationNotesPath, createNote, deleteNote, updateNote, type Note } from '../../../api/applications'
import { sessionToast } from '../../../api/auth'
import { ApiError, errorMessage } from '../../../api/http'
import { isNotFound, parseNoteForm, withOpenEdits } from '../../../lib/applicationDetail'
import { formatDate } from '../../../lib/date'
import { useRun } from '../../../lib/useRun'
import { Button } from '../../ui/Button'
import { ConfirmDialog } from '../../ui/ConfirmDialog'
import { ErrorState } from '../../ui/ErrorState'
import { Skeleton } from '../../ui/Skeleton'
import { TextArea } from '../../ui/TextArea'
import { useKept } from './useKept'

type NotesProps = {
  applicationId: string
  /** Hồ sơ đã lưu trữ. Form đang mở vẫn hiện để không mất chữ, nhưng không gửi được. */
  readOnly: boolean
}

export function Notes({ applicationId, readOnly }: NotesProps) {
  const { data, setData, error, loading, reload } = useKept<{ data: Note[] }>(applicationNotesPath(applicationId))
  const [formShown, setFormShown] = useState(false)
  if (!readOnly && !formShown) setFormShown(true)
  /** Các ghi chú đang mở form sửa, giữ bản lúc bắt đầu sửa. */
  const [edits, setEdits] = useState<Note[]>([])
  const [notify] = useState(sessionToast)

  /** Hiện kết quả ngay, rồi tải lại để thay cho lần tải cũ có thể đang chạy. */
  function apply(change: (notes: Note[]) => Note[]) {
    setData((current) => current && { data: change(current.data) })
    reload()
  }

  const stopEditing = (id: string) => setEdits((current) => current.filter((item) => item.id !== id))

  function renderList() {
    if (!data) {
      if (!loading) return <ErrorState message={errorMessage(error)} onRetry={reload} />
      return (
        <div role="status">
          <span className="sr-only">Đang tải ghi chú...</span>
          <Skeleton className="h-24" />
        </div>
      )
    }
    const notes = withOpenEdits(data.data, edits)
    if (notes.length === 0) {
      return (
        <p className="text-[13px]/[18px] text-muted">
          {readOnly
            ? 'Hồ sơ này không có ghi chú.'
            : 'Chưa có ghi chú. Ghi lại phản hồi của nhà tuyển dụng hoặc việc cần chuẩn bị tiếp theo.'}
        </p>
      )
    }
    return (
      <ul className="flex flex-col gap-3">
        {notes.map((note) => (
          <NoteItem
            key={note.id}
            applicationId={applicationId}
            note={note}
            editing={edits.find((item) => item.id === note.id)}
            gone={!data.data.some((item) => item.id === note.id)}
            readOnly={readOnly}
            notify={notify}
            onEdit={() => setEdits((current) => [...current, note])}
            onStopEdit={() => stopEditing(note.id)}
            onReload={reload}
            onSaved={(saved) => {
              stopEditing(note.id)
              apply((current) =>
                current.some((item) => item.id === saved.id)
                  ? current.map((item) => (item.id === saved.id ? saved : item))
                  : [saved, ...current],
              )
            }}
            onDeleted={() => apply((current) => current.filter((item) => item.id !== note.id))}
          />
        ))}
      </ul>
    )
  }

  return (
    <>
      {formShown && (
        <NoteForm
          label="Ghi chú mới"
          submitLabel="Thêm ghi chú"
          readOnly={readOnly}
          send={(body) => createNote(applicationId, body)}
          onSaved={(saved) => {
            apply((notes) => [saved, ...notes.filter((item) => item.id !== saved.id)])
            notify('Đã thêm ghi chú.')
          }}
        />
      )}
      {data && !loading && Boolean(error) && (
        <p role="alert" className="text-[13px]/[18px] text-error">
          Chưa tải lại được ghi chú.{' '}
          <button type="button" onClick={reload} className="font-medium underline">
            Thử lại
          </button>
        </p>
      )}
      {renderList()}
    </>
  )
}

type NoteItemProps = NotesProps & {
  note: Note
  /** Bản lúc bắt đầu sửa; không có thì đang chỉ xem. */
  editing?: Note
  /** Ghi chú đã bị xoá ở nơi khác, còn hiện vì form sửa đang mở. */
  gone: boolean
  notify: ReturnType<typeof sessionToast>
  onEdit: () => void
  onStopEdit: () => void
  onReload: () => void
  onSaved: (note: Note) => void
  /** Đã xoá, hoặc vừa biết là không còn. */
  onDeleted: () => void
}

function NoteItem(props: NoteItemProps) {
  const { applicationId, note, editing, gone, readOnly, notify, onEdit, onStopEdit, onReload, onSaved, onDeleted } = props
  /** Đã từng mở form: sửa xong thì đưa focus về nút "Sửa". */
  const [edited, setEdited] = useState(false)
  const { pending, run } = useRun()
  const itemRef = useRef<HTMLLIElement>(null)

  function handleDelete() {
    return run(async () => {
      try {
        await deleteNote(applicationId, note.id)
        notify('Đã xoá ghi chú.')
      } catch (error) {
        if (!isNotFound(error)) {
          // Hộp xác nhận đã bị gỡ cùng khung thì không còn chỗ hiện lỗi.
          if (!itemRef.current) notify(`Chưa xoá được ghi chú. ${errorMessage(error)}`)
          throw error
        }
        notify('Ghi chú này không còn tồn tại.')
      }
      onDeleted()
    })
  }

  if (editing) {
    return (
      <li className="flex flex-col gap-3 rounded-md border border-border bg-subtle p-3">
        {gone && (
          <p role="alert" className="rounded-md bg-warning-soft px-3 py-2 text-[13px]/[18px] text-on-warning-soft">
            Ghi chú này đã bị xoá ở nơi khác. Bạn có thể lưu phần đang nhập thành ghi chú mới.
          </p>
        )}
        {note.version !== editing.version && (
          <div role="alert" className="rounded-md bg-warning-soft px-3 py-2 text-[13px]/[18px] text-on-warning-soft">
            <p>Ghi chú này đã được sửa ở nơi khác. Lưu sẽ thay bản mới nhất dưới đây bằng nội dung bạn đang nhập:</p>
            <p className="mt-1 max-h-40 overflow-y-auto wrap-anywhere whitespace-pre-wrap">{note.body}</p>
          </div>
        )}
        <NoteForm
          label="Sửa ghi chú"
          submitLabel={gone ? 'Lưu thành ghi chú mới' : 'Lưu ghi chú'}
          defaultValue={editing.body}
          autoFocus
          readOnly={readOnly}
          // Bản mới hơn bản lúc bắt đầu sửa luôn được hiện ở trên, nên người dùng biết mình thay nội dung nào.
          send={(body) => (gone ? createNote(applicationId, body) : updateNote(applicationId, note, body))}
          onSaved={(saved) => {
            onSaved(saved)
            notify(gone ? 'Đã thêm ghi chú.' : 'Đã lưu ghi chú.')
          }}
          onConflict={onReload}
          onGone={gone ? undefined : onDeleted}
          onCancel={onStopEdit}
        />
      </li>
    )
  }

  return (
    <li ref={itemRef} className="flex flex-col gap-2 rounded-md border border-border bg-subtle p-3">
      <p className="wrap-anywhere whitespace-pre-wrap">{note.body}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium">
        <p className="mr-auto text-muted tabular-nums">
          {formatDate(note.created_at)}
          {note.version > 1 && ` · Sửa ${formatDate(note.updated_at)}`}
        </p>
        {!readOnly && (
          <>
            <button
              type="button"
              autoFocus={edited}
              onClick={() => {
                setEdited(true)
                onEdit()
              }}
              className="min-h-6 text-ink-2 transition-colors hover:text-ink"
            >
              Sửa
            </button>
            <ConfirmDialog
              trigger={
                <button type="button" className="min-h-6 text-error hover:underline">
                  Xoá
                </button>
              }
              title="Xoá ghi chú này?"
              description="Ghi chú sẽ bị xoá hẳn và không khôi phục được."
              confirmLabel="Xoá ghi chú"
              pending={pending}
              onConfirm={handleDelete}
            />
          </>
        )}
      </div>
    </li>
  )
}

type NoteFormProps = {
  label: string
  submitLabel: string
  defaultValue?: string
  autoFocus?: boolean
  readOnly: boolean
  send: (body: string) => Promise<Note>
  onSaved: (note: Note) => void
  /** Ghi chú đã được sửa ở nơi khác: tải lại, giữ nguyên chữ đang nhập. */
  onConflict?: () => void
  /** Ghi chú đang sửa không còn tồn tại; form vẫn mở để lưu thành ghi chú mới. */
  onGone?: () => void
  onCancel?: () => void
}

function NoteForm(props: NoteFormProps) {
  const { label, submitLabel, defaultValue = '', autoFocus, readOnly, send, onSaved, onConflict, onGone, onCancel } = props
  // Object để lỗi lặp lại vẫn đưa focus về ô nhập.
  const [error, setError] = useState<{ message: string }>()
  const { pending, run } = useRun()
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (error) formRef.current?.querySelector('textarea')?.focus()
  }, [error])

  async function submit(form: HTMLFormElement) {
    const { body, error: invalid } = parseNoteForm(new FormData(form))
    setError(invalid ? { message: invalid } : undefined)
    if (invalid) return
    try {
      const saved = await send(body)
      form.reset()
      onSaved(saved)
    } catch (reason) {
      if (reason instanceof ApiError && reason.code === 'version_conflict') {
        onConflict?.()
        return setError({ message: 'Chưa lưu vì ghi chú đã được sửa ở nơi khác. Xem bản mới nhất ở trên rồi lưu lại.' })
      }
      if (onGone && isNotFound(reason)) {
        onGone()
        return setError({ message: 'Chưa lưu được vì ghi chú không còn tồn tại.' })
      }
      const field = reason instanceof ApiError ? reason.fields.find((item) => item.field === 'body') : undefined
      setError({ message: field?.message ?? `Chưa lưu được ghi chú. ${errorMessage(reason)}` })
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    void run(() => submit(form))
  }

  return (
    <form ref={formRef} data-draft noValidate onSubmit={handleSubmit} className="flex flex-col gap-2">
      <TextArea
        name="body"
        label={label}
        defaultValue={defaultValue}
        error={error?.message}
        autoFocus={autoFocus}
        readOnly={readOnly || pending}
      />
      <div className="flex flex-wrap justify-end gap-3">
        {onCancel && (
          <Button variant="secondary" locked={pending} onClick={onCancel}>
            Huỷ
          </Button>
        )}
        <Button type="submit" locked={readOnly || pending}>
          {pending ? 'Đang gửi...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
