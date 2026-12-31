import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false } })
after(() => vite.close())
const auth = await vite.ssrLoadModule('/src/api/auth.ts')
const { restoreCompany } = await vite.ssrLoadModule('/src/api/companies.ts')
const { restoreItem } = await vite.ssrLoadModule('/src/api/restore.ts')
const { dismissToast, getToast, runToastAction, toast } = await vite.ssrLoadModule('/src/lib/toast.ts')

const json = (status, body) => new globalThis.Response(JSON.stringify(body), { status })
const fail = (status, code) => json(status, { error: { code, message: code, request_id: 'r' } })
const noContent = () => new globalThis.Response(null, { status: 204 })

let restoreReply
let refreshReply
let logoutReply
let userId
globalThis.fetch = async (url) => {
  if (url.endsWith('/auth/login')) return json(200, { access_token: 't', user: { id: userId } })
  if (url.endsWith('/auth/refresh')) return refreshReply()
  if (url.endsWith('/auth/logout')) return logoutReply()
  assert.equal(url, '/api/v1/companies/c1/restore')
  return restoreReply()
}

const restore = () => restoreItem('A', () => restoreCompany('c1'))

beforeEach(async () => {
  dismissToast()
  logoutReply = noContent
  userId = 'u1'
  await auth.login({ email: 'a@example.com', password: 'x' })
})

test('nút trên thông báo chỉ chạy một lần, kể cả khi bấm hai lần liền; không có kết quả thì tự đóng', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let count = 0
  toast('Đã lưu trữ A.', { label: 'Hoàn tác', onClick: () => count++ })
  runToastAction()
  runToastAction()
  assert.equal(count, 1)
  assert.equal(getToast().message, 'Đã lưu trữ A.')
  t.mock.timers.tick(30_000)
  assert.equal(getToast(), undefined)

  toast('Đã lưu trữ B.', { label: 'Hoàn tác', onClick: () => toast('Đã khôi phục B.') })
  runToastAction()
  t.mock.timers.tick(30_000)
  assert.equal(getToast().message, 'Đã khôi phục B.')
})

test('khôi phục báo kết quả và không ném lỗi', async () => {
  restoreReply = () => json(200, {})
  await restore()
  assert.equal(getToast().message, 'Đã khôi phục A.')
  for (const [status, code] of [[404, 'not_found'], [500, 'internal_error']]) {
    restoreReply = () => fail(status, code)
    await restore()
    assert.equal(getToast().message, `Chưa khôi phục được A. ${code}`)
  }
  restoreReply = () => Promise.reject(new TypeError('offline'))
  await restore()
  assert.match(getToast().message, /^Chưa khôi phục được A\. Không kết nối/)
})

test('hết phiên thì vẫn báo; đăng xuất trong lúc chờ thì không', async () => {
  restoreReply = () => fail(401, 'unauthorized')
  refreshReply = () => fail(401, 'session_expired')
  await restore()
  assert.equal(getToast().message, 'Chưa khôi phục được A. session_expired')

  // Request khác refresh thất bại trước, nên lỗi nhận được là `unauthorized`.
  await auth.login({ email: 'a@example.com', password: 'x' })
  dismissToast()
  restoreReply = async () => {
    await assert.rejects(auth.refreshSession())
    return fail(401, 'unauthorized')
  }
  await restore()
  assert.equal(getToast().message, 'Chưa khôi phục được A. unauthorized')
  dismissToast()

  await auth.login({ email: 'a@example.com', password: 'x' })
  restoreReply = async () => {
    await auth.logout()
    return json(200, {})
  }
  await restore()
  assert.equal(getToast(), undefined)
})

test('401 trong lúc đang đăng xuất không biến thành hết phiên', async () => {
  let loggingOut
  refreshReply = () => fail(401, 'session_expired')
  restoreReply = () => {
    loggingOut = auth.logout()
    return fail(401, 'unauthorized')
  }
  await restore()
  await loggingOut
  assert.equal(getToast(), undefined)
})

test('thông báo của phiên trước không hiện sau khi đăng xuất hoặc đổi tài khoản', async () => {
  const notify = auth.sessionToast()
  notify('Đã lưu trữ A.')
  assert.equal(getToast().message, 'Đã lưu trữ A.')
  await auth.logout()
  notify('Đã lưu trữ A.')
  assert.equal(getToast(), undefined)
  userId = 'u2'
  await auth.login({ email: 'b@example.com', password: 'x' })
  notify('Đã lưu trữ A.')
  assert.equal(getToast(), undefined)
})

test('đăng xuất đóng thông báo cũ ngay khi bắt đầu và cả thông báo hiện trong lúc chờ', async () => {
  toast('Chưa đăng xuất được.')
  logoutReply = () => {
    assert.equal(getToast(), undefined)
    toast('Đã khôi phục A.')
    return noContent()
  }
  await auth.logout()
  assert.equal(getToast(), undefined)
})
