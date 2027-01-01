import type { Application, ApplicationList, ApplicationStatus } from '../api/applications'
import type { ApplicationSort } from './applications'

/** Một lần chuyển hồ sơ sang cột khác mà dữ liệu của các cột có thể chưa có. */
export type StatusMove = {
  /** Hồ sơ như sẽ hiện ở cột đích. */
  application: Application
  /** Bộ lọc lúc chuyển: cột đang hiện bộ lọc khác thì không chen thẻ vào. */
  scope: string
  /** Số thứ tự khi backend đã nhận; chưa có là đang gửi. */
  settled?: number
}

export const lastSettled = (moves: StatusMove[]) => Math.max(0, ...moves.map(({ settled }) => settled ?? 0))

/** Backend đã nhận: giữ hồ sơ vừa trả về tới khi các cột tải lại xong. */
export function settleMove(moves: StatusMove[], { scope }: StatusMove, application: Application): StatusMove[] {
  return [
    ...moves.filter((item) => item.application.id !== application.id),
    { application, scope, settled: lastSettled(moves) + 1 },
  ]
}

/** Thêm vào đúng chỗ theo cách sắp xếp của contract, để tải lại xong thẻ không nhảy. */
function insert(list: Application[], application: Application, sort: ApplicationSort) {
  const field = sort.replace('-', '') as 'created_at' | 'applied_on' | 'updated_at'
  const sign = sort.startsWith('-') ? -1 : 1
  // Chưa có ngày thì luôn ở cuối.
  const order = ({ [field]: value }: Application) => (value === null ? Infinity : sign * Date.parse(value))
  const index = list.findIndex((item) => order(item) > order(application))
  return list.toSpliced(index < 0 ? list.length : index, 0, application)
}

/** Xếp thẻ theo thứ tự người dùng đã đặt. Thẻ chưa có trong thứ tự đó đứng sau mọi thẻ đi trước nó trong danh sách. */
export function applyOrder(applications: Application[], order: string[] | undefined) {
  if (!order) return applications
  const result = order.flatMap((id) => applications.find((item) => item.id === id) ?? [])
  let last = -1
  for (const application of applications) {
    let index = result.indexOf(application)
    if (index < 0) {
      index = last + 1
      result.splice(index, 0, application)
    }
    last = Math.max(last, index)
  }
  return result
}

type Column = {
  status: ApplicationStatus
  scope: string
  sort: ApplicationSort
  /** `lastSettled` lúc cột nhận dữ liệu: các lần chuyển tới số này đã nằm trong dữ liệu. */
  seen: number
}

/** Thẻ và tổng số của một cột sau khi tính các lần chuyển. Dữ liệu đã có sẵn kết quả thì không tính hai lần. */
export function applyMoves(list: ApplicationList | undefined, moves: StatusMove[], column: Column) {
  let applications = list?.data ?? []
  let total = list?.pagination.total_items ?? 0
  for (const { application, scope, settled = Infinity } of moves) {
    if (settled <= column.seen) continue
    const index = applications.findIndex(({ id }) => id === application.id)
    if (application.status !== column.status) {
      if (index < 0) continue
      applications = applications.toSpliced(index, 1)
      total -= 1
    } else if (index >= 0) {
      if (applications[index].version < application.version) applications = applications.with(index, application)
    } else if (scope === column.scope) {
      applications = insert(applications, application, column.sort)
      total += 1
    }
  }
  return { applications, total }
}
