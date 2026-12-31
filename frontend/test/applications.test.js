import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false } })
after(() => vite.close())
const lib = await vite.ssrLoadModule('/src/lib/applications.ts')

const read = (search) => lib.readApplicationParams(new globalThis.URLSearchParams(search))
const parse = (values) => {
  const form = new globalThis.FormData()
  for (const [key, value] of Object.entries(values)) form.set(key, value)
  return lib.parseApplicationForm(form)
}

test('URL không hợp lệ về mặc định', () => {
  const defaults = read('')
  assert.equal(defaults.view, 'category')
  assert.equal(defaults.page, 1)
  assert.equal(defaults.filters.sort, '-created_at')
  for (const date of ['2025-02-30', '2025-13-01', '12/03/2025', '2025-3-1']) {
    const search = `view=x&page=0&sort=toString&status=toString&applied_from=${date}&applied_to=${date}`
    assert.deepEqual(read(search), defaults, date)
  }
  assert.equal(read('applied_from=2024-02-29').filters.appliedFrom, '2024-02-29')
})

test('job_id là bộ lọc, trừ khi link mở dialog tạo hồ sơ', () => {
  const filter = read('job_id=j1')
  assert.deepEqual([filter.filters.jobId, filter.isNew, filter.newJobId], ['j1', false, ''])
  const create = read('new=1&job_id=j1')
  assert.deepEqual([create.filters.jobId, create.isNew, create.newJobId], ['', true, 'j1'])
})

test('đường dẫn danh sách chỉ gồm bộ lọc đang bật', () => {
  assert.equal(lib.applicationListPath(read('').filters, 1), '/applications?sort=-created_at&page=1&page_size=20')
  const { filters } = read('q=a%26b&status=offer&company_id=c1&job_id=j1&applied_from=2025-01-01&applied_to=2025-02-01')
  assert.equal(
    lib.applicationListPath(filters, 2, 40),
    '/applications?sort=-created_at&page=2&page_size=40&q=a%26b&status=offer&company_id=c1&job_id=j1&applied_from=2025-01-01&applied_to=2025-02-01',
  )
})

test('hồ sơ đã lưu trữ luôn ở chế độ Danh sách', () => {
  const { view, filters, detailId } = read('archived=true&view=category&application_id=a1')
  assert.equal(view, 'list')
  assert.equal(detailId, 'a1')
  assert.equal(
    lib.applicationListPath(filters, 1),
    '/applications?sort=-created_at&page=1&page_size=20&archived=true',
  )
  assert.equal(read('archived=1').filters.archived, false)
})

test('khoảng ngày ngược', () => {
  const reversed = (search) => lib.isRangeReversed(read(search).filters)
  assert.equal(reversed('applied_from=2025-02-02&applied_to=2025-02-01'), true)
  assert.equal(reversed('applied_from=2025-02-01&applied_to=2025-02-01'), false)
  assert.equal(reversed('applied_from=2025-02-02'), false)
})

test('để trống ngày ứng tuyển thì không gửi applied_on', () => {
  const { body, errors } = parse({ applied_on: '', application_url: '', cv_version: ' ' })
  assert.deepEqual(JSON.parse(JSON.stringify(body)), { url: null, cv_version: null, documents: null })
  assert.deepEqual(errors, {})
  assert.equal(parse({ applied_on: '2025-03-12' }).body.applied_on, '2025-03-12')
})

test('đường dẫn của hồ sơ không lẫn với link tin của cơ hội mới', () => {
  const { body } = parse({ url: 'https://job.example.com', application_url: 'https://hr.example.com' })
  assert.equal(body.url, 'https://hr.example.com')
  assert.deepEqual(Object.keys(parse({ application_url: 'a.vn', cv_version: 'x'.repeat(201) }).errors).sort(), [
    'cv_version',
    'url',
  ])
})

test('lỗi 422 về đúng ô', () => {
  const error = (field) => ({ field, code: 'invalid', message: field })
  assert.deepEqual(lib.splitFieldErrors(['job.title', 'job.company.name', 'job', 'url'].map(error)), {
    job: { title: 'job.title', company: 'job.company.name' },
    application: { job: 'job', url: 'url' },
  })
})
