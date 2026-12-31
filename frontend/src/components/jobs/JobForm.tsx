import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { ApiError, errorMessage } from '../../api/http'
import { createJob, updateJob, type Job } from '../../api/jobs'
import { jobFields, jobName, jobTexts, parseJobForm, type JobField } from '../../lib/jobs'
import { Button } from '../ui/Button'
import { ConflictNotice } from '../ui/ConflictNotice'
import { ArchiveJob, goneMessage, isNotFound, type RunProps } from './ArchiveJob'
import { JobFields } from './JobFields'

/** Phần người dùng đã nhập nhưng không lưu được vì 409, dưới dạng chữ. */
export type UnsavedJob = Partial<Record<JobField, string | null>>

type JobFormProps = RunProps & {
  job?: Job
  unsaved?: UnsavedJob
  onConflict?: (changes: UnsavedJob) => void
}

export function JobForm({ job, unsaved, pending, run, onDone, onConflict }: JobFormProps) {
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})
  const [message, setMessage] = useState<string>()
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const { body, errors: invalid } = parseJobForm(form)
    // Ngày gõ dở có giá trị rỗng: không báo thì sẽ xoá mất hạn nộp đang có.
    if (event.currentTarget.querySelector<HTMLInputElement>('[name="deadline"]')?.validity.badInput) {
      invalid.deadline = 'Hạn nộp chưa hợp lệ.'
    }
    const company = { name: String(form.get('company_name')).trim() }
    const name = jobName({ title: body.title, company })
    void run(async () => {
      setErrors(invalid)
      setMessage(undefined)
      if (Object.keys(invalid).length > 0) return
      try {
        if (job) await updateJob(job.id, { ...body, version: job.version })
        else await createJob(body)
        onDone(job ? `Đã lưu ${name}.` : `Đã thêm ${name}.`)
      } catch (error) {
        if (job && isNotFound(error)) return onDone(goneMessage)
        if (job && error instanceof ApiError && error.code === 'version_conflict') {
          const before = jobTexts(job)
          const changes = Object.entries(jobTexts({ ...job, ...body, company })).filter(
            ([field, value]) => value !== before[field as JobField],
          )
          return onConflict?.(Object.fromEntries(changes))
        }
        setMessage(errorMessage(error))
        if (error instanceof ApiError) {
          setErrors(Object.fromEntries(error.fields.map((item) => [item.field, item.message])))
        }
      }
    })
  }

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      {job && unsaved && (
        <ConflictNotice subject="Cơ hội này" fields={jobFields} unsaved={unsaved} current={jobTexts(job)} />
      )}
      <JobFields job={job} errors={errors} />
      {message && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[13px]/[18px] text-on-danger-soft">
          {message}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {job && (
          <div className="mr-auto">
            <ArchiveJob
              job={job}
              pending={pending}
              run={run}
              onDone={onDone}
              trigger={
                <Button variant="secondary" locked={pending}>
                  Lưu trữ
                </Button>
              }
            />
          </div>
        )}
        <Button type="submit" locked={pending}>
          {pending ? 'Đang gửi...' : job ? 'Lưu thay đổi' : 'Lưu cơ hội'}
        </Button>
      </div>
    </form>
  )
}
