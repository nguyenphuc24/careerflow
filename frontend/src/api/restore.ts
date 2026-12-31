import { notifyChanged } from '../lib/changed'
import { sessionToast } from './auth'
import { ApiError, errorMessage } from './http'

/** Khôi phục một mục đã lưu trữ và báo bằng toast. Không ném lỗi, vì "Hoàn tác" chạy khi trang gọi nó có thể đã đóng. */
export async function restoreItem(name: string, restore: () => Promise<unknown>) {
  const notify = sessionToast()
  try {
    await restore()
    notify(`Đã khôi phục ${name}.`)
  } catch (error) {
    notify(`Chưa khôi phục được ${name}. ${errorMessage(error)}`)
    if (!(error instanceof ApiError && error.code === 'not_found')) return
  }
  notifyChanged()
}
