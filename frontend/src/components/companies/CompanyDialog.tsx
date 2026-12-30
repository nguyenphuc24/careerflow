import { useEffect, useRef, useState } from 'react'
import { companyPath, type Company, type CompanyInput } from '../../api/companies'
import { ApiError, errorMessage } from '../../api/http'
import { useGet } from '../../api/useGet'
import { Dialog } from '../ui/Dialog'
import { ErrorState } from '../ui/ErrorState'
import { Skeleton } from '../ui/Skeleton'
import { CompanyForm, goneMessage, type FormProps } from './CompanyForm'

type CompanyDialogProps = {
  /** Không có thì là thêm mới. */
  companyId?: string
  onClose: () => void
  onReturnFocus: () => void
  /** Đóng dialog, báo `message` và làm mới danh sách. */
  onDone: (message: string) => void
  /** Danh sách phía sau đã cũ nhưng dialog còn mở. */
  onStale: () => void
}

export function CompanyDialog({ companyId, onClose, onReturnFocus, onDone, onStale }: CompanyDialogProps) {
  const [pending, setPending] = useState(false)
  const running = useRef(false) // chặn ngay lần gửi thứ hai, trước khi nút kịp khoá

  async function run(action: () => Promise<void>) {
    if (running.current) return
    running.current = true
    setPending(true)
    try {
      await action()
    } finally {
      running.current = false
      setPending(false)
    }
  }

  const formProps = { pending, run, onDone }
  return (
    <Dialog
      title={companyId ? 'Sửa công ty' : 'Thêm công ty'}
      onClose={() => !pending && onClose()}
      onReturnFocus={onReturnFocus}
    >
      {companyId ? <EditCompany id={companyId} onStale={onStale} {...formProps} /> : <CompanyForm {...formProps} />}
    </Dialog>
  )
}

/** Lấy bản mới nhất rồi mới cho sửa; gặp 409 thì lấy lại. */
function EditCompany({ id, onStale, ...formProps }: FormProps & { id: string; onStale: () => void }) {
  const { data, error, loading, reload } = useGet<Company>(companyPath(id))
  const [unsaved, setUnsaved] = useState<Partial<CompanyInput>>()
  const { onDone } = formProps

  useEffect(() => {
    if (error instanceof ApiError && error.code === 'not_found') onDone(goneMessage)
  }, [error, onDone])

  if (loading) {
    return (
      <div role="status">
        <span className="sr-only">Đang tải công ty...</span>
        <Skeleton className="h-96" />
      </div>
    )
  }
  if (!data) return <ErrorState message={errorMessage(error)} onRetry={reload} />
  return (
    <CompanyForm
      company={data}
      unsaved={unsaved}
      onConflict={(changes) => {
        // Gộp để 409 lần sau không xoá phần chưa lưu của lần trước.
        setUnsaved((current) => ({ ...current, ...changes }))
        reload()
        onStale()
      }}
      {...formProps}
    />
  )
}
