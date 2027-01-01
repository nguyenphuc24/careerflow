import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false } })
after(() => vite.close())
const { applyMoves, applyOrder, lastSettled, settleMove } = await vite.ssrLoadModule('/src/lib/statusMoves.ts')

const app = (id, status, day, version = 1) => {
  const time = `2025-03-${day}T02:00:00Z`
  return { id, status, version, created_at: time, updated_at: time, applied_on: day === '01' ? null : `2025-03-${day}` }
}
const list = (data, total = data.length) => ({ data, pagination: { total_items: total } })
const column = (status, extra) => ({ status, scope: 's', sort: '-created_at', seen: 0, ...extra })
const show = (...args) => {
  const { applications, total } = applyMoves(...args)
  return `${applications.map(({ id, version }) => id + version).join()} ${total}`
}

const a = app('a', 'applied', '10')
const move = { application: { ...a, status: 'offer' }, scope: 's' }
const applied = list([app('b', 'applied', '12'), a], 25)
const offer = list([app('c', 'offer', '12'), app('d', 'offer', '08')])

test('đang gửi: thẻ rời cột cũ, vào đúng chỗ ở cột mới, tổng số đổi theo', () => {
  assert.equal(show(applied, [move], column('applied')), 'b1 24')
  assert.equal(show(offer, [move], column('offer')), 'c1,a1,d1 3')
  assert.equal(show(offer, [move], column('offer', { sort: 'created_at' })), 'a1,c1,d1 3')
  assert.equal(show(undefined, [move], column('offer')), 'a1 1')
  assert.equal(show(offer, [], column('offer')), 'c1,d1 2')
})

test('chưa có ngày ứng tuyển thì ở cuối', () => {
  const noDate = { application: app('n', 'offer', '01'), scope: 's' }
  assert.equal(show(offer, [noDate], column('offer', { sort: '-applied_on' })), 'c1,d1,n1 3')
  assert.equal(show(list([noDate.application]), [move], column('offer', { sort: 'applied_on' })), 'a1,n1 2')
})

test('dữ liệu tải giữa chừng đã có kết quả thì không tính hai lần', () => {
  const reloaded = list([app('a', 'offer', '10', 2)])
  assert.equal(show(reloaded, [move], column('offer')), 'a2 1')
  assert.equal(show(list([]), [move], column('applied')), ' 0')
})

test('cột đang hiện bộ lọc khác thì không chen thẻ vào', () => {
  assert.equal(show(offer, [move], column('offer', { scope: 'khác' })), 'c1,d1 2')
})

test('đã nhận: giữ tới khi cột có dữ liệu mới, chuyển tiếp dùng version mới', () => {
  const settled = settleMove([move], move, app('a', 'offer', '10', 2))
  assert.equal(lastSettled(settled), 1)
  assert.equal(show(offer, settled, column('offer')), 'c1,a2,d1 3')
  assert.equal(show(applied, settled, column('applied')), 'b1 24')
  // Đã tải lại nhưng thẻ nằm ở phần chưa tải: không thêm lần nữa.
  assert.equal(show(offer, settled, column('offer', { seen: 1 })), 'c1,d1 2')

  // Chuyển về cột cũ khi cột đó chưa kịp tải lại.
  const back = { application: { ...app('a', 'applied', '10', 2) }, scope: 's' }
  const again = settleMove([...settled, back], back, app('a', 'applied', '10', 3))
  assert.equal(again.length, 1)
  assert.equal(lastSettled(again), 2)
  assert.equal(show(applied, again, column('applied')), 'b1,a3 25')
  assert.equal(show(offer, again, column('offer')), 'c1,d1 2')
})

test('thứ tự tự đặt giữ nguyên khi cột tải lại, có thẻ mới hoặc mất thẻ', () => {
  const order = (ids, placed) => applyOrder([...ids].map((id) => app(id, 'offer', '10')), placed).map(({ id }) => id).join('')
  assert.equal(order('abc'), 'abc')
  assert.equal(order('abc', ['c', 'a', 'b']), 'cab')
  assert.equal(order('ab', ['c', 'b', 'a']), 'ba')
  assert.equal(order('nabcm', ['c', 'a', 'b']), 'ncabm')
  // "Xem thêm" sau khi đưa thẻ cuối lên đầu: các thẻ mới vẫn ở cuối.
  assert.equal(order('abcdef', ['c', 'a', 'b']), 'cabdef')
})

test('hai hồ sơ chuyển cùng lúc không ảnh hưởng nhau', () => {
  const other = { application: { ...app('b', 'offer', '12') }, scope: 's' }
  const moves = settleMove([move, other], other, app('b', 'offer', '12', 2))
  assert.deepEqual(moves[0], move)
  assert.equal(show(applied, moves, column('applied')), ' 23')
  assert.equal(show(offer, moves, column('offer')), 'c1,b2,a1,d1 4')
})
