import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false } })
after(() => vite.close())
const lib = await vite.ssrLoadModule('/src/lib/applicationDetail.ts')
const { ApiError } = await vite.ssrLoadModule('/src/api/http.ts')
const applications = await vite.ssrLoadModule('/src/api/applications.ts')

const form = (values) => {
  const data = new globalThis.FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

test('chỉ có trạng thái hiện tại và các bước backend cho phép, theo thứ tự chung', () => {
  const options = lib.statusOptions({ status: 'interview', allowed_transitions: ['offer', 'applied'] })
  assert.deepEqual(Object.keys(options), ['applied', 'interview', 'offer'])
  assert.equal(options.interview, 'Phỏng vấn')
})

test('sửa hồ sơ: ô để trống gửi null, kể cả ngày ứng tuyển', () => {
  const empty = { applied_on: null, url: null, cv_version: null, documents: null }
  assert.deepEqual(lib.parseApplicationEdit(form({ applied_on: '', documents: ' ' })), { body: empty, errors: {} })
  const { body, errors } = lib.parseApplicationEdit(form({ applied_on: '2025-03-12', application_url: 'a.vn' }))
  assert.equal(body.applied_on, '2025-03-12')
  assert.deepEqual(Object.keys(errors), ['url'])
})

test('ghi chú: không rỗng, tối đa 10000 ký tự, giữ xuống dòng', () => {
  assert.equal(lib.parseNoteForm(form({ body: ' \n ' })).error, 'Nhập nội dung ghi chú.')
  assert.deepEqual(lib.parseNoteForm(form({ body: 'a\n<b>b</b>' })), { body: 'a\n<b>b</b>', error: undefined })
  assert.equal(lib.parseNoteForm(form({ body: '😀'.repeat(10_000) })).error, undefined)
  assert.match(lib.parseNoteForm(form({ body: 'x'.repeat(10_001) })).error, /10000/)
})

test('nội dung chưa lưu: khác bản gốc, không tính khác biệt xuống dòng', () => {
  assert.equal(lib.isChanged({ value: 'a\nb', defaultValue: 'a\r\nb' }), false)
  assert.equal(lib.isChanged({ value: 'a', defaultValue: '' }), true)
})

test('ghi chú đang sửa bị xoá ở nơi khác vẫn ở chỗ cũ', () => {
  const [a, b, c] = [3, 2, 1].map((day) => ({ id: `n${day}`, created_at: `2025-03-0${day}T00:00:00Z` }))
  assert.deepEqual(lib.withOpenEdits([a, c], [b]), [a, b, c])
  assert.deepEqual(lib.withOpenEdits([a, b], [{ ...b, version: 1 }]), [a, b])
  assert.deepEqual(lib.withOpenEdits([], [b]), [b])
})

test('chỉ hỏi lại khi URL rời khung đang mở', () => {
  const at = (search, pathname = '/applications') => ({ pathname, search })
  const open = at('?application_id=a&page=9')
  assert.equal(lib.isSameDetail(open, at('?page=2&application_id=a')), true)
  assert.equal(lib.isSameDetail(open, at('?page=9')), false)
  assert.equal(lib.isSameDetail(open, at('?application_id=b')), false)
  assert.equal(lib.isSameDetail(open, at('?application_id=a', '/jobs')), false)
})

test('lỗi 409 và 404 cần tải lại, lỗi khác thì không', () => {
  const conflict = new ApiError(409, 'version_conflict', 'Hãy tải lại.')
  assert.equal(lib.isStale(conflict), true)
  assert.equal(lib.isStale(new ApiError(409, 'invalid_transition', 'x')), true)
  assert.equal(lib.isStale(new ApiError(404, 'not_found', 'x')), true)
  assert.equal(lib.isStale(new ApiError(500, 'internal_error', 'x')), false)
  assert.match(lib.statusErrorMessage(conflict), /thay đổi ở nơi khác/)
  assert.equal(
    lib.statusErrorMessage(new ApiError(409, 'invalid_transition', 'Không chuyển được.')),
    'Chưa đổi được trạng thái. Không chuyển được.',
  )
})

test('request gửi đúng đường dẫn và version', async () => {
  const sent = []
  globalThis.fetch = async (url, { method, body }) => {
    sent.push([method, url, body && JSON.parse(body)])
    return new globalThis.Response(method === 'DELETE' ? null : '{}', { status: method === 'DELETE' ? 204 : 200 })
  }
  await applications.changeApplicationStatus({ id: 'a1', version: 3 }, 'offer')
  await applications.updateNote('a1', { id: 'n1', version: 2 }, 'x')
  await applications.deleteNote('a1', 'n1')
  assert.deepEqual(sent, [
    ['POST', '/api/v1/applications/a1/status', { version: 3, status: 'offer' }],
    ['PATCH', '/api/v1/applications/a1/notes/n1', { version: 2, body: 'x' }],
    ['DELETE', '/api/v1/applications/a1/notes/n1', undefined],
  ])
})
