import { useEffect, useState } from 'react'
import { errorMessage } from '../../api/http'
import { jobPath, type Job } from '../../api/jobs'
import { useGet } from '../../api/useGet'
import { useRun } from '../../lib/useRun'
import { Dialog } from '../ui/Dialog'
import { ErrorState } from '../ui/ErrorState'
import { Skeleton } from '../ui/Skeleton'
import { goneMessage, isNotFound, type RunProps } from './ArchiveJob'
import { JobForm, type UnsavedJob } from './JobForm'

type JobDialogProps = {
  /** Không có thì là thêm mới. */
  jobId?: string
  onClose: () => void
  onReturnFocus: () => void
  /** Đóng dialog, báo `message` và làm mới danh sách. */
  onDone: RunProps['onDone']
  /** Danh sách phía sau đã cũ nhưng dialog còn mở. */
  onStale: () => void
}

export function JobDialog({ jobId, onClose, onReturnFocus, onDone, onStale }: JobDialogProps) {
  const { pending, run } = useRun()
  const formProps = { pending, run, onDone }
  return (
    <Dialog
      title={jobId ? 'Sửa cơ hội' : 'Lưu cơ hội mới'}
      onClose={() => !pending && onClose()}
      onReturnFocus={onReturnFocus}
    >
      {jobId ? <EditJob id={jobId} onStale={onStale} {...formProps} /> : <JobForm {...formProps} />}
    </Dialog>
  )
}

/** Lấy bản mới nhất rồi mới cho sửa; gặp 409 thì lấy lại. */
function EditJob({ id, onStale, ...formProps }: RunProps & { id: string; onStale: () => void }) {
  const { data, error, loading, reload } = useGet<Job>(jobPath(id))
  const [unsaved, setUnsaved] = useState<UnsavedJob>()
  const { onDone } = formProps

  useEffect(() => {
    if (isNotFound(error)) onDone(goneMessage)
  }, [error, onDone])

  if (loading) {
    return (
      <div role="status">
        <span className="sr-only">Đang tải cơ hội...</span>
        <Skeleton className="h-96" />
      </div>
    )
  }
  if (!data) return <ErrorState message={errorMessage(error)} onRetry={reload} />
  return (
    <JobForm
      job={data}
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
