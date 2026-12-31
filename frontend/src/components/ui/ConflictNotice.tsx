type ConflictNoticeProps<F extends string> = {
  /** Thứ đã bị thay đổi, đứng đầu câu. */
  subject: string
  fields: Record<F, { label: string }>
  /** Phần người dùng đã nhập nhưng không lưu được vì 409. */
  unsaved: NoInfer<Partial<Record<F, string | null>>>
  current: NoInfer<Record<F, string | null>>
}

/** Báo dữ liệu đã đổi ở nơi khác, kèm những gì người dùng đã nhập mà chưa lưu được. */
export function ConflictNotice<F extends string>({ subject, fields, unsaved, current }: ConflictNoticeProps<F>) {
  const lost = (Object.entries(unsaved) as [F, string | null][]).filter(([field, value]) => value !== current[field])
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-md bg-warning-soft px-3 py-2 text-[13px]/[18px] text-on-warning-soft"
    >
      <p>
        {subject} đã được thay đổi ở nơi khác. Form đang hiện bản mới nhất
        {lost.length > 0 && ', thay đổi của bạn chưa được lưu'}.
      </p>
      {lost.length > 0 && (
        <dl className="max-h-40 overflow-y-auto wrap-anywhere whitespace-pre-wrap">
          {lost.map(([field, value]) => (
            <div key={field}>
              <dt className="inline font-medium">{fields[field].label} bạn đã nhập: </dt>
              <dd className="inline">{value ?? '(để trống)'}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
