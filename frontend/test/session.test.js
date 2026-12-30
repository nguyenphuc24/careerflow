import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true } })
after(() => vite.close())

const user = { id: 'u1', full_name: 'A', email: 'a@example.com', created_at: '2025-03-01T02:00:00Z' }
const otherUser = { ...user, id: 'u2' }
const json = (status, body) => new globalThis.Response(JSON.stringify(body), { status })
const fail = (status, code) => json(status, { error: { code, message: code, request_id: 'r' } })

let calls
let loginReply
let refreshReply
let logoutReply
let auth
let client

// Máy chủ giả: chỉ token do refresh cấp mới dùng được.
globalThis.fetch = async (url, { headers }) => {
  calls.push(url)
  const token = headers.get('Authorization')
  if (url.endsWith('/auth/refresh')) return refreshReply()
  if (url.endsWith('/auth/login')) return loginReply()
  if (url.endsWith('/auth/logout')) return logoutReply()
  if (url.endsWith('/slow')) await new Promise((resolve) => globalThis.setTimeout(resolve, 50))
  return token === 'Bearer new' ? json(200, { ok: true }) : fail(401, 'unauthorized')
}

beforeEach(async () => {
  vite.moduleGraph.invalidateAll()
  auth = await vite.ssrLoadModule('/src/api/auth.ts')
  client = await vite.ssrLoadModule('/src/api/client.ts')
  calls = []
  loginReply = () => json(200, { access_token: 'old', user })
  refreshReply = () => json(200, { access_token: 'new', user })
  await auth.login({ email: 'a@example.com', password: 'x' })
})

const refreshCount = () => calls.filter((url) => url.endsWith('/auth/refresh')).length

test('nhiều 401, kể cả 401 đến muộn, chỉ refresh một lần', async () => {
  const results = await Promise.all([client.api('/a'), client.api('/b'), client.api('/slow')])
  assert.deepEqual(results, [{ ok: true }, { ok: true }, { ok: true }])
  assert.equal(refreshCount(), 1)
})

test('refresh 401 xoá token và không lặp', async () => {
  refreshReply = () => fail(401, 'session_expired')
  await assert.rejects(client.api('/a'), { code: 'session_expired' })
  assert.equal(auth.getAccessToken(), '')
  assert.equal(refreshCount(), 1)
})

test('refresh 500 hoặc mất mạng giữ nguyên phiên', async () => {
  refreshReply = () => fail(500, 'internal_error')
  await assert.rejects(client.api('/a'), { code: 'internal_error' })
  refreshReply = () => Promise.reject(new TypeError('offline'))
  await assert.rejects(client.api('/a'), { code: 'network_error' })
  assert.equal(auth.getAccessToken(), 'old')
})

test('refresh ra tài khoản khác thì không gửi lại request', async () => {
  refreshReply = () => json(200, { access_token: 'new', user: otherUser })
  await assert.rejects(client.api('/a', { method: 'POST', body: {} }), { code: 'account_changed' })
  assert.equal(calls.filter((url) => url.endsWith('/a')).length, 1)
  assert.equal(auth.getUserId(), 'u2')
})

test('token đã đổi sang tài khoản khác trong lúc chờ thì không gửi lại request', async () => {
  const pending = assert.rejects(client.api('/slow', { method: 'POST', body: {} }), { code: 'account_changed' })
  loginReply = () => json(200, { access_token: 'new', user: otherUser })
  await auth.login({ email: 'b@example.com', password: 'x' })
  await pending
  assert.equal(calls.filter((url) => url.endsWith('/slow')).length, 1)
  assert.equal(refreshCount(), 0)
})

test('đăng xuất hai lần cùng lúc chỉ gửi một request; lỗi thì giữ phiên và gửi lại được', async () => {
  logoutReply = () => fail(500, 'internal_error')
  await Promise.all([auth.logout(), auth.logout()].map((call) => assert.rejects(call, { code: 'internal_error' })))
  assert.equal(calls.filter((url) => url.endsWith('/auth/logout')).length, 1)
  assert.equal(auth.getUserId(), 'u1')
  logoutReply = () => new globalThis.Response(null, { status: 204 })
  await auth.logout()
  assert.equal(auth.getAccessToken(), '')
  assert.equal(auth.getUserId(), undefined)
})

test('return_to chỉ nhận đường dẫn trong site', async () => {
  const { safeReturnTo } = await vite.ssrLoadModule('/src/lib/returnTo.ts')
  for (const path of ['/', '/companies?page=2', '/jobs?q=a%20b#x']) assert.equal(safeReturnTo(path), path)
  const outside = [null, '', 'companies', 'https://evil.example', 'javascript:alert(1)', '//evil.example', '//']
  outside.push('/\\evil.example', '/\t/evil.example', '/.//evil.example', '/a/..//evil.example', ' //evil.example')
  for (const value of outside) assert.equal(safeReturnTo(value), '/', String(value))
})
