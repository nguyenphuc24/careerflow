import { Tabs } from 'radix-ui'
import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { createApplication, type ApplicationStatus } from '../../api/applications'
import { sessionToast } from '../../api/auth'
import { ApiError, errorMessage } from '../../api/http'
import type { Job } from '../../api/jobs'
import { applicationFields, parseApplicationForm, splitFieldErrors } from '../../lib/applications'
import { notifyChanged } from '../../lib/changed'
import { parseJobForm } from '../../lib/jobs'
import { applicationStatuses } from '../../lib/status'
import { JobFields } from '../jobs/JobFields'
import { Button } from '../ui/Button'
import { SegmentedTabs } from '../ui/SegmentedTabs'
import { StatusPill } from '../ui/StatusPill'
import { TextArea } from '../ui/TextArea'
import { TextField } from '../ui/TextField'
import { JobPicker } from './JobPicker'

const sources = [
  { value: 'saved', label: 'Cơ hội đã lưu', icon: 'bookmark' },
  { value: 'new', label: 'Nhập cơ hội mới', icon: 'edit_note' },
]

type FieldErrors = Partial<Record<string, string>>

export type FormProps = {
  status: ApplicationStatus
  pending: boolean
  /** Chạy một thao tác gửi; bỏ qua nếu thao tác trước chưa xong. */
  run: (action: () => Promise<void>) => Promise<void>
  /** Đã tạo xong: đóng dialog. */
  onDone: () => void
  /** Người dùng bấm link trong form để xem các hồ sơ đã có. */
  onLeave: () => void
}

type ApplicationFormProps = FormProps & { job?: Job; notice?: string }

export function ApplicationForm({ status, job: initialJob, notice, pending, run, onDone, onLeave }: ApplicationFormProps) {
  const [source, setSource] = useState('saved')
  const [job, setJob] = useState(initialJob)
  const [errors, setErrors] = useState<{ job: FieldErrors; application: FieldErrors }>({ job: {}, application: {} })
  const [message, setMessage] = useState<string>()
  const formRef = useRef<HTMLFormElement>(null)
  const pickedRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const { body, errors: invalid } = parseApplicationForm(data)
    const newJob = source === 'new' ? parseJobForm(data) : undefined
    // Ngày gõ dở có giá trị rỗng, không được coi như người dùng để trống.
    const isPartialDate = (name: string) =>
      form.querySelector<HTMLInputElement>(`[name="${name}"]`)?.validity.badInput ?? false
    if (isPartialDate('applied_on')) invalid.applied_on = 'Ngày ứng tuyển chưa hợp lệ.'
    if (newJob && isPartialDate('deadline')) newJob.errors.deadline = 'Hạn nộp chưa hợp lệ.'
    if (!newJob && !job) invalid.job = 'Chọn một cơ hội, hoặc chuyển sang “Nhập cơ hội mới”.'

    void run(async () => {
      const jobErrors = newJob?.errors ?? {}
      setErrors({ job: jobErrors, application: invalid })
      setMessage(undefined)
      const target = newJob?.body ?? (job && { id: job.id })
      if (!target || Object.keys({ ...jobErrors, ...invalid }).length > 0) return
      const notify = sessionToast()
      try {
        const created = await createApplication({ job: target, status, ...body })
        notify(`Đã tạo hồ sơ ${created.job.title}.`)
        // Người dùng đã sang trang khác thì không còn dialog để đóng.
        if (formRef.current) onDone()
        notifyChanged()
      } catch (error) {
        if (!formRef.current) return notify(`Chưa tạo được hồ sơ. ${errorMessage(error)}`)
        setMessage(errorMessage(error))
        if (error instanceof ApiError) setErrors(splitFieldErrors(error.fields))
      }
    })
  }

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="flex flex-wrap items-center gap-2 text-xs font-medium">
        Trạng thái hồ sơ <StatusPill {...applicationStatuses[status]} />
      </p>
      {notice && (
        <p role="alert" className="rounded-md bg-warning-soft px-3 py-2 text-[13px]/[18px] text-on-warning-soft">
          {notice}
        </p>
      )}

      <Tabs.Root value={source} onValueChange={setSource} className="flex flex-col gap-4">
        <SegmentedTabs label="Nguồn cơ hội" items={sources} />
        {/* Giữ cả hai phần trong cây để đổi qua lại không mất nội dung đã nhập. */}
        <Tabs.Content value="saved" forceMount className="flex flex-col gap-2 data-[state=inactive]:hidden">
          <div ref={pickedRef} tabIndex={-1} className="outline-none">
            {/* Nút vừa bấm sẽ biến mất khi đổi phần này: chuyển focus trước. */}
            {job ? (
              <PickedJob
                job={job}
                locked={pending}
                onClear={() => {
                  pickedRef.current?.focus()
                  setJob(undefined)
                }}
                onLeave={onLeave}
              />
            ) : (
              <JobPicker
                onPick={(picked) => {
                  pickedRef.current?.focus()
                  setJob(picked)
                }}
              />
            )}
          </div>
          {errors.application.job && (
            <p role="alert" className="text-[13px]/[18px] text-error">
              {errors.application.job}
            </p>
          )}
        </Tabs.Content>
        <Tabs.Content value="new" forceMount className="flex flex-col gap-4 data-[state=inactive]:hidden">
          <JobFields errors={errors.job} />
        </Tabs.Content>
      </Tabs.Root>

      <div className="flex flex-col gap-4 border-t border-border pt-4">
        <div className="flex flex-col gap-1.5">
          <TextField
            name="applied_on"
            label="Ngày ứng tuyển"
            icon="calendar_today"
            type="date"
            max="9999-12-31"
            error={errors.application.applied_on}
          />
          {status === 'applied' && (
            <p className="text-[13px]/[18px] text-muted">Để trống thì lấy ngày hôm nay.</p>
          )}
        </div>
        <TextField
          name="application_url"
          label={applicationFields.url.label}
          icon="link"
          type="url"
          placeholder="https://"
          error={errors.application.url}
        />
        <TextField
          name="cv_version"
          label={applicationFields.cv_version.label}
          icon="description"
          placeholder="Ví dụ: CV_Design_v2.pdf"
          error={errors.application.cv_version}
        />
        <TextArea
          name="documents"
          label={applicationFields.documents.label}
          rows={3}
          error={errors.application.documents}
        />
      </div>

      {message && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[13px]/[18px] text-on-danger-soft">
          {message}
        </p>
      )}
      <Button type="submit" locked={pending} className="self-end">
        {pending ? 'Đang gửi...' : 'Tạo hồ sơ'}
      </Button>
    </form>
  )
}

type PickedJobProps = { job: Job; locked: boolean; onClear: () => void; onLeave: () => void }

function PickedJob({ job, locked, onClear, onLeave }: PickedJobProps) {
  const details = [job.company.name, job.location, job.salary].filter(Boolean).join(' · ')
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-3 rounded-md border border-border p-3">
        <div className="min-w-0 wrap-anywhere">
          <p className="font-heading font-semibold">{job.title}</p>
          <p className="text-[13px]/[18px] text-muted">{details}</p>
        </div>
        <Button variant="secondary" locked={locked} onClick={onClear} className="shrink-0">
          Chọn cơ hội khác
        </Button>
      </div>
      {job.application_count > 0 && (
        <p className="rounded-md bg-warning-soft px-3 py-2 text-[13px]/[18px] text-on-warning-soft">
          Cơ hội này đã có {job.application_count} hồ sơ. Bạn vẫn có thể tạo thêm nếu ứng tuyển lại.{' '}
          <Link
            to={{ pathname: '/applications', search: `?job_id=${encodeURIComponent(job.id)}` }}
            onClick={(event) => {
              if (locked) return event.preventDefault()
              // Mở ở tab hoặc cửa sổ khác thì dialog và nội dung đang nhập vẫn ở lại.
              if (!(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) onLeave()
            }}
            className="font-medium underline"
          >
            Xem hồ sơ đã có
          </Link>
        </p>
      )}
    </div>
  )
}
