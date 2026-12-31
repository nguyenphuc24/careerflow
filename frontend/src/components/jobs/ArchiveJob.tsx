import type { ReactNode } from 'react'
import { ApiError } from '../../api/http'
import { archiveJob, restoreJob, type Job } from '../../api/jobs'
import { restoreItem } from '../../api/restore'
import { jobName } from '../../lib/jobs'
import type { toast } from '../../lib/toast'
import { ConfirmDialog } from '../ui/ConfirmDialog'

export const goneMessage = 'Cơ hội này không còn tồn tại. Danh sách đã được làm mới.'

export const isNotFound = (error: unknown) => error instanceof ApiError && error.code === 'not_found'

export type RunProps = {
  pending: boolean
  /** Chạy một thao tác gửi; bỏ qua nếu thao tác trước chưa xong. */
  run: (action: () => Promise<void>) => Promise<void>
  /** Báo kết quả và làm mới danh sách. */
  onDone: typeof toast
}

/** Nút lưu trữ kèm hộp xác nhận; xong thì thông báo có "Hoàn tác". */
export function ArchiveJob({ job, trigger, pending, run, onDone }: RunProps & { job: Job; trigger: ReactNode }) {
  const name = jobName(job)

  function handleArchive() {
    return run(async () => {
      try {
        await archiveJob(job.id)
        onDone(`Đã lưu trữ ${name}.`, {
          label: 'Hoàn tác',
          onClick: () => void restoreItem(name, () => restoreJob(job.id)),
        })
      } catch (error) {
        if (!isNotFound(error)) throw error
        onDone(goneMessage)
      }
    })
  }

  return (
    <ConfirmDialog
      trigger={trigger}
      title={`Lưu trữ ${name}?`}
      description="Cơ hội sẽ không còn trong danh sách. Hồ sơ ứng tuyển liên quan vẫn được giữ nguyên."
      confirmLabel="Lưu trữ cơ hội"
      pending={pending}
      onConfirm={handleArchive}
    />
  )
}
