import { useId, useState } from 'react'
import { jobFiltersPath, type Job, type JobFilters } from '../../api/jobs'
import { useGet } from '../../api/useGet'
import { isPastDate } from '../../lib/date'
import { employmentTypes, jobFields, jobStatusChoices, jobStatuses } from '../../lib/jobs'
import { Field } from '../ui/Field'
import { Select } from '../ui/Select'
import { StatusPill } from '../ui/StatusPill'
import { TextArea } from '../ui/TextArea'
import { TextField } from '../ui/TextField'
import { CompanyCombobox } from './CompanyCombobox'

type JobFieldsProps = {
  job?: Partial<Job>
  /** Khoá theo tên field của JobCreate. */
  errors: Partial<Record<string, string>>
}

/** Các ô của một cơ hội, đọc lại bằng `parseJobForm`. Không gồm nút gửi. */
export function JobFields({ job, errors }: JobFieldsProps) {
  const id = useId()
  const { data: suggestions } = useGet<JobFilters>(jobFiltersPath)
  const [company, setCompany] = useState<{ id?: string; name: string }>(job?.company ?? { name: '' })
  const [employmentType, setEmploymentType] = useState<string>(job?.employment_type ?? 'none')
  const [deadline, setDeadline] = useState(job?.deadline ?? '')
  const companyError = errors.company ?? errors['company.name'] ?? errors['company.id']

  const field = (name: 'title' | 'location' | 'salary' | 'source' | 'url' | 'description') => ({
    name,
    label: jobFields[name].label,
    defaultValue: job?.[name] ?? '',
    error: errors[name],
  })

  return (
    <div className="flex flex-col gap-4">
      <TextField {...field('title')} icon="work" required autoFocus />
      <Field id={`${id}-company`} label={jobFields.company.label} error={companyError}>
        <CompanyCombobox
          id={`${id}-company`}
          name="company_name"
          placeholder="Chọn công ty đã lưu hoặc nhập tên mới"
          error={companyError}
          text={company.name}
          onTextChange={(name) => setCompany({ name })}
          onPick={(picked) => setCompany({ id: picked.id, name: picked.name })}
          emptyMessage={(name) => `Chưa có công ty nào khớp. “${name}” sẽ được thêm khi bạn lưu.`}
        />
        <input type="hidden" name="company_id" value={company.id ?? ''} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField {...field('location')} icon="location_on" list={`${id}-locations`} />
        <Field id={`${id}-type`} label={jobFields.employment_type.label} error={errors.employment_type}>
          <Select
            id={`${id}-type`}
            label={jobFields.employment_type.label}
            value={employmentType}
            options={{ none: 'Chưa chọn', ...employmentTypes }}
            onChange={setEmploymentType}
          />
          <input type="hidden" name="employment_type" value={employmentType} />
        </Field>
        <TextField {...field('salary')} icon="payments" placeholder="Ví dụ: 8–12 triệu" />
        <TextField {...field('source')} icon="travel_explore" list={`${id}-sources`} placeholder="Ví dụ: LinkedIn" />
      </div>
      <TextField {...field('url')} icon="link" type="url" placeholder="https://" />
      <TextArea {...field('description')} />
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField
          name="deadline"
          label={jobFields.deadline.label}
          error={errors.deadline}
          icon="event"
          type="date"
          max="9999-12-31"
          value={deadline}
          onChange={(event) => setDeadline(event.target.value)}
        />
        <StatusField
          id={`${id}-status`}
          initial={job?.status ?? 'interested'}
          overdue={deadline !== '' && isPastDate(deadline)}
          error={errors.status}
        />
      </div>
      <Suggestions id={`${id}-locations`} values={suggestions?.locations} />
      <Suggestions id={`${id}-sources`} values={suggestions?.sources} />
    </div>
  )
}

type StatusFieldProps = { id: string; initial: Job['status']; overdue: boolean; error?: string }

function StatusField({ id, initial, overdue, error }: StatusFieldProps) {
  const [status, setStatus] = useState<string>(initial)
  const { label } = jobFields.status

  if (initial === 'applied') {
    return (
      <div className="flex flex-col items-start gap-1.5">
        <p className="text-xs font-medium">{label}</p>
        <StatusPill {...jobStatuses.applied} />
        <p className="text-[13px]/[18px] text-muted">Tự đặt theo hồ sơ ứng tuyển của cơ hội này.</p>
      </div>
    )
  }
  return (
    <Field id={id} label={label} error={error}>
      <Select id={id} label={label} value={status} options={jobStatusChoices} onChange={setStatus} />
      {/* Chỉ gửi khi đã đổi: "Hết hạn" có thể do backend tính theo hạn nộp, gửi lại sẽ thành lựa chọn cố định. */}
      {status !== initial && <input type="hidden" name="status" value={status} />}
      <p role="status" className="text-[13px]/[18px] text-muted empty:hidden">
        {overdue &&
          status !== 'not_interested' &&
          'Đã quá hạn nộp nên cơ hội được tính là hết hạn. Muốn mở lại, hãy đổi hạn nộp rồi chọn Quan tâm.'}
      </p>
    </Field>
  )
}

function Suggestions({ id, values = [] }: { id: string; values?: string[] }) {
  return (
    <datalist id={id}>
      {values.map((value) => (
        <option key={value} value={value} />
      ))}
    </datalist>
  )
}
