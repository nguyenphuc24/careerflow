import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false } })
after(() => vite.close())
const lib = await vite.ssrLoadModule('/src/lib/companies.ts')
const { websiteHref } = await vite.ssrLoadModule('/src/lib/form.ts')
const { pageItems } = await vite.ssrLoadModule('/src/lib/pagination.ts')

const read = (search) => lib.readCompanyParams(new globalThis.URLSearchParams(search))
const parse = (values) => {
  const form = new globalThis.FormData()
  for (const [key, value] of Object.entries(values)) form.set(key, value)
  return lib.parseCompanyForm(form)
}

test('URL không hợp lệ về mặc định', () => {
  const defaults = { view: 'grid', archived: false, sort: '-created_at', page: 1, q: '' }
  assert.deepEqual(read(''), defaults)
  for (const page of ['0', '-1', '1.5', 'abc', '1e3', '99999999999999999999']) {
    assert.deepEqual(read(`view=x&sort=toString&page=${page}&q=%20`), defaults, page)
  }
  assert.deepEqual(read('view=list&sort=-name&page=3&q=a&archived=true'), {
    view: 'list',
    archived: true,
    sort: '-name',
    page: 3,
    q: 'a',
  })
  assert.equal(read('archived=1').archived, false)
  assert.equal(read('view=category&sort=-name').sort, 'industry')
  assert.equal(read(`q=${'x'.repeat(300)}`).q.length, 200)
})

test('đường dẫn danh sách mã hoá từ khoá', () => {
  assert.equal(lib.companyListPath({ q: 'a&b', sort: 'name', page: 2 }), '/companies?sort=name&page=2&q=a%26b')
  assert.equal(lib.companyListPath({ q: '', sort: 'name', page: 1 }), '/companies?sort=name&page=1')
  assert.equal(
    lib.companyListPath({ q: '', sort: 'name', page: 1, archived: true }),
    '/companies?sort=name&page=1&archived=true',
  )
})

test('nhóm theo lĩnh vực, null vào Chưa phân loại', () => {
  const [a, b, c] = [{ industry: 'IT' }, { industry: null }, { industry: 'IT' }]
  assert.deepEqual(lib.groupByIndustry([a, b, c]), [
    ['IT', [a, c]],
    ['Chưa phân loại', [b]],
  ])
})

test('chỉ http và https thành link', () => {
  assert.equal(websiteHref('https://a.example.com/x'), 'https://a.example.com/x')
  for (const value of [null, '', 'a.example.com', 'javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x']) {
    assert.equal(websiteHref(value), undefined, String(value))
  }
})

test('form thành body của contract', () => {
  assert.deepEqual(parse({ name: ' A ', industry: '  ', website: 'https://a.example.com', notes: '' }), {
    body: { name: 'A', industry: null, location: null, website: 'https://a.example.com', notes: null },
    errors: {},
  })
  assert.deepEqual(Object.keys(parse({ name: ' ', industry: 'x'.repeat(101), website: 'a.vn' }).errors).sort(), [
    'industry',
    'name',
    'website',
  ])
  assert.deepEqual(parse({ name: '😀'.repeat(200) }).errors, {})
  assert.match(parse({ name: 'A', website: 'HTTPS://công-ty.vn/a b' }).body.website, /^https:\/\/xn--[!-~]+\/a%20b$/)
})

test('số trang rút gọn', () => {
  assert.deepEqual(pageItems(1, 2), [1, 2])
  assert.deepEqual(pageItems(3, 5), [1, 2, 3, 4, 5])
  assert.deepEqual(pageItems(5, 10), [1, null, 4, 5, 6, null, 10])
  assert.deepEqual(pageItems(10, 10), [1, null, 9, 10])
})
