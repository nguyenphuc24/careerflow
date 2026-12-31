import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false } })
after(() => vite.close())
const { parseProfileForm } = await vite.ssrLoadModule('/src/lib/profile.ts')

const parse = (values) => {
  const form = new globalThis.FormData()
  for (const [key, value] of Object.entries(values)) form.set(key, value)
  return parseProfileForm(form)
}

test('form hồ sơ thành body của contract', () => {
  assert.deepEqual(parse({ full_name: ' A ', phone: '  ', portfolio_url: '' }), {
    body: { full_name: 'A', phone: null, portfolio_url: null },
    errors: {},
  })
  assert.deepEqual(parse({ full_name: '😀'.repeat(100), phone: '0'.repeat(20) }).errors, {})
  assert.equal(parse({ full_name: 'A', portfolio_url: 'HTTPS://A.vn/x y' }).body.portfolio_url, 'https://a.vn/x%20y')
})

test('form hồ sơ báo lỗi theo field', () => {
  const invalid = { full_name: ' ', phone: '0'.repeat(21), portfolio_url: 'javascript:alert(1)' }
  assert.deepEqual(Object.keys(parse(invalid).errors).sort(), ['full_name', 'phone', 'portfolio_url'])
  assert.match(parse({ full_name: 'x'.repeat(101) }).errors.full_name, /100/)
  assert.match(parse({ full_name: 'A', portfolio_url: `https://a.vn/${'x'.repeat(2048)}` }).errors.portfolio_url, /2048/)
})
