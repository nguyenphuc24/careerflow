import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { archiveCompany, createCompany, updateCompany, type Company, type CompanyInput } from '../../api/companies'
import { ApiError, errorMessage } from '../../api/http'
import { companyFields, parseCompanyForm, type CompanyField } from '../../lib/companies'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { TextArea } from '../ui/TextArea'
import { TextField } from '../ui/TextField'

export const goneMessage = 'Công ty này không còn tồn tại. Danh sách đã được làm mới.'

export type FormProps = {
  pending: boolean
  /** Chạy một thao tác gửi; bỏ qua nếu thao tác trước chưa xong. */
  run: (action: () => Promise<void>) => Promise<void>
  onDone: (message: string) => void
}

type CompanyFormProps = FormProps & {
  company?: Company
  /** Phần người dùng đã nhập nhưng không lưu được vì 409. */
  unsaved?: Partial<CompanyInput>
  onConflict?: (changes: Partial<CompanyInput>) => void
}

const isNotFound = (error: unknown) => error instanceof ApiError && error.code === 'not_found'

export function CompanyForm({ company, unsaved, pending, run, onDone, onConflict }: CompanyFormProps) {
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})
  const [message, setMessage] = useState<string>()
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const { body, errors: invalid } = parseCompanyForm(new FormData(event.currentTarget))
    void run(async () => {
      setErrors(invalid)
      setMessage(undefined)
      if (Object.keys(invalid).length > 0) return
      try {
        if (company) await updateCompany(company.id, { ...body, version: company.version })
        else await createCompany(body)
        onDone(company ? `Đã lưu ${body.name}.` : `Đã thêm ${body.name}.`)
      } catch (error) {
        if (company && isNotFound(error)) return onDone(goneMessage)
        if (company && error instanceof ApiError && error.code === 'version_conflict') {
          const changes = Object.entries(body).filter(([field, value]) => value !== company[field as CompanyField])
          return onConflict?.(Object.fromEntries(changes))
        }
        setMessage(errorMessage(error))
        if (error instanceof ApiError) {
          setErrors(Object.fromEntries(error.fields.map((item) => [item.field, item.message])))
        }
      }
    })
  }

  function handleArchive({ id, name }: Company) {
    return run(async () => {
      try {
        await archiveCompany(id)
        onDone(`Đã lưu trữ ${name}.`)
      } catch (error) {
        if (!isNotFound(error)) throw error
        onDone(goneMessage)
      }
    })
  }

  const field = (name: CompanyField) => ({
    name,
    label: companyFields[name].label,
    defaultValue: company?.[name] ?? '',
    error: errors[name],
  })

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      {company && unsaved && <ConflictNotice company={company} unsaved={unsaved} />}
      <TextField {...field('name')} icon="apartment" required autoFocus />
      <TextField {...field('industry')} icon="category" />
      <TextField {...field('location')} icon="location_on" />
      <TextField {...field('website')} icon="language" type="url" placeholder="https://" />
      <TextArea {...field('notes')} />
      {message && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[13px]/[18px] text-on-danger-soft">
          {message}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {company && (
          <div className="mr-auto">
            <ConfirmDialog
              trigger={
                <Button variant="secondary" locked={pending}>
                  Lưu trữ
                </Button>
              }
              title={`Lưu trữ ${company.name}?`}
              description="Công ty sẽ không còn trong danh sách. Cơ hội và hồ sơ ứng tuyển liên quan vẫn được giữ nguyên."
              confirmLabel="Lưu trữ công ty"
              pending={pending}
              onConfirm={() => handleArchive(company)}
            />
          </div>
        )}
        <Button type="submit" locked={pending}>
          {pending ? 'Đang gửi...' : company ? 'Lưu thay đổi' : 'Lưu công ty'}
        </Button>
      </div>
    </form>
  )
}

function ConflictNotice({ company, unsaved }: { company: Company; unsaved: Partial<CompanyInput> }) {
  const lost = (Object.entries(unsaved) as [CompanyField, string | null][]).filter(
    ([field, value]) => value !== company[field],
  )
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-md bg-warning-soft px-3 py-2 text-[13px]/[18px] text-on-warning-soft"
    >
      <p>
        Công ty này đã được thay đổi ở nơi khác. Form đang hiện bản mới nhất
        {lost.length > 0 && ', thay đổi của bạn chưa được lưu'}.
      </p>
      {lost.length > 0 && (
        <dl className="max-h-40 overflow-y-auto wrap-anywhere whitespace-pre-wrap">
          {lost.map(([field, value]) => (
            <div key={field}>
              <dt className="inline font-medium">{companyFields[field].label} bạn đã nhập: </dt>
              <dd className="inline">{value ?? '(để trống)'}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
