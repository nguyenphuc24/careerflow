import assert from 'node:assert/strict'
import process from 'node:process'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false } })
after(() => vite.close())
const lib = await vite.ssrLoadModule('/src/lib/jobs.ts')
const { formatDate, isPastDate } = await vite.ssrLoadModule('/src/lib/date.ts')

const read = (search) => lib.readJobParams(new globalThis.URLSearchParams(search))
const parse = (values) => {
  const form = new globalThis.FormData()
  for (const [key, value] of Object.entries(values)) form.set(key, value)
  return lib.parseJobForm(form)
}

test('ngày không lệch theo múi giờ của máy', () => {
  const original = process.env.TZ
  for (const zone of ['America/Los_Angeles', 'Asia/Ho_Chi_Minh', 'Pacific/Kiritimati']) {
    process.env.TZ = zone
    assert.equal(formatDate('2025-03-28'), '28 Th03 2025', zone)
  }
  process.env.TZ = 'Asia/Ho_Chi_Minh'
  assert.equal(formatDate('2025-03-28T18:00:00Z'), '29 Th03 2025')
  if (original === undefined) delete process.env.TZ
  else process.env.TZ = original
})

test('quá hạn tính theo ngày ở Việt Nam', () => {
  const lateEvening = new Date('2025-03-28T16:59:00Z') // 23:59 ngày 28
  const midnight = new Date('2025-03-28T17:00:00Z') // 00:00 ngày 29
  assert.equal(isPastDate('2025-03-28', lateEvening), false)
  assert.equal(isPastDate('2025-03-28', midnight), true)
})

test('URL không hợp lệ về mặc định', () => {
  const filters = { q: '', company_id: '', location: '', status: '', employment_type: '', source: '' }
  const defaults = { view: 'grid', archived: false, page: 1, filters }
  assert.deepEqual(read(''), defaults)
  assert.deepEqual(read('view=x&archived=1&page=0&status=toString&employment_type=x&q=%20'), defaults)
  const { view, page, filters: chosen } = read('view=list&page=2&status=expired&employment_type=other&company_id=c1')
  assert.deepEqual([view, page, chosen.status, chosen.employment_type, chosen.company_id], ['list', 2, 'expired', 'other', 'c1'])
})

test('đường dẫn danh sách chỉ gồm bộ lọc đang chọn', () => {
  assert.equal(lib.jobListPath(read('')), '/jobs?page=1')
  assert.equal(lib.jobListPath(read('q=a%26b&source=X&archived=true&page=3')), '/jobs?page=3&q=a%26b&source=X&archived=true')
})

test('form thành body của contract', () => {
  const empty = { location: null, employment_type: null, salary: null, source: null, url: null, deadline: null, description: null }
  assert.deepEqual(parse({ title: ' A ', company_name: ' Mới ', company_id: '', employment_type: 'none' }), {
    body: { title: 'A', company: { name: 'Mới' }, ...empty },
    errors: {},
  })
  const { body } = parse({ title: 'A', company_name: 'B', company_id: 'c1', employment_type: 'contract', status: 'expired' })
  assert.deepEqual(body, { title: 'A', company: { id: 'c1' }, ...empty, employment_type: 'contract', status: 'expired' })
  assert.equal('status' in parse({ title: 'A', company_name: 'B', status: 'applied' }).body, false)
})

test('form báo lỗi theo field', () => {
  assert.deepEqual(Object.keys(parse({ url: 'javascript:alert(1)', deadline: '20255-01-01' }).errors).sort(), [
    'company',
    'deadline',
    'title',
    'url',
  ])
  assert.match(parse({ title: 'A', company_name: 'x'.repeat(201) }).errors.company, /200/)
})

test('nhóm theo trạng thái, bỏ nhóm rỗng', () => {
  const jobs = ['expired', 'interested', 'expired'].map((status, id) => ({ id, status }))
  const groups = lib.groupByStatus(jobs).map(({ status, items }) => [status, items.map(({ id }) => id)])
  assert.deepEqual(groups, [
    ['interested', [1]],
    ['expired', [0, 2]],
  ])
})
