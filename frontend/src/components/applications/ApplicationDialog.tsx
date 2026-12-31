import type { ApplicationStatus } from '../../api/applications'
import { ApiError, errorMessage } from '../../api/http'
import { jobPath, type Job } from '../../api/jobs'
import { useGet } from '../../api/useGet'
import { useRun } from '../../lib/useRun'
import { Dialog } from '../ui/Dialog'
import { ErrorState } from '../ui/ErrorState'
import { Skeleton } from '../ui/Skeleton'
import { ApplicationForm, type FormProps } from './ApplicationForm'

type ApplicationDialogProps = Omit<FormProps, 'pending' | 'run'> & {
  status: ApplicationStatus
  /** Cơ hội chọn sẵn, lấy từ link mở dialog. */
  jobId?: string
  onClose: () => void
  onReturnFocus: () => void
}

export function ApplicationDialog({ jobId, onClose, onReturnFocus, ...props }: ApplicationDialogProps) {
  const { pending, run } = useRun()
  const formProps = { pending, run, ...props }
  return (
    <Dialog title="Tạo hồ sơ ứng tuyển" onClose={() => !pending && onClose()} onReturnFocus={onReturnFocus}>
      {jobId ? <PickedJobForm jobId={jobId} {...formProps} /> : <ApplicationForm {...formProps} />}
    </Dialog>
  )
}

function PickedJobForm({ jobId, ...formProps }: FormProps & { jobId: string }) {
  const { data, error, loading, reload } = useGet<Job>(jobPath(jobId))

  if (loading) {
    return (
      <div role="status">
        <span className="sr-only">Đang tải cơ hội...</span>
        <Skeleton className="h-96" />
      </div>
    )
  }
  if (data) return <ApplicationForm job={data} {...formProps} />
  // 422: `job_id` trên URL không đúng dạng.
  if (error instanceof ApiError && [404, 422].includes(error.status)) {
    return <ApplicationForm notice="Không tìm thấy cơ hội này. Hãy chọn cơ hội khác hoặc nhập mới." {...formProps} />
  }
  return <ErrorState message={errorMessage(error)} onRetry={reload} />
}
