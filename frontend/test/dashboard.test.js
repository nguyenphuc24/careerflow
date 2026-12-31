import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { createServer } from 'vite'

const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false } })
after(() => vite.close())
const { DashboardStats } = await vite.ssrLoadModule('/src/components/dashboard/DashboardStats.tsx')

const render = (component, props) =>
  renderToStaticMarkup(createElement(MemoryRouter, null, createElement(component, props)))

const byStatus = { preparing: 2, applied: 4, reviewing: 5, interview: 7, offer: 3, rejected: 8, withdrawn: 2 }

test('số liệu lấy nguyên từ API', () => {
  const html = render(DashboardStats, {
    stats: {
      tracked_jobs: 14,
      tracked_jobs_this_week: 3,
      applications_applied: 26,
      companies_applied: 8,
      applications_waiting: 9,
      applications_by_status: byStatus,
    },
  })
  for (const text of ['>14<', '+3 tuần này', '>26<', '8 công ty', '>9<', '34,6% tổng số', '>7<']) {
    assert.ok(html.includes(text), text)
  }
})

test('chưa có hồ sơ thì không chia cho 0', () => {
  const html = render(DashboardStats, {
    stats: {
      tracked_jobs: 0,
      tracked_jobs_this_week: 0,
      applications_applied: 0,
      companies_applied: 0,
      applications_waiting: 0,
      applications_by_status: { ...byStatus, interview: 0 },
    },
  })
  assert.equal(html.match(/>0</g).length, 4)
  assert.ok(!html.includes('NaN') && !html.includes('tổng số'))
})

test('dòng hồ sơ trỏ tới chi tiết, field null để trống', async () => {
  const { RecentTable } = await vite.ssrLoadModule('/src/components/dashboard/RecentTable.tsx')
  const html = render(RecentTable, {
    applications: [
      {
        id: 'a1',
        job: { id: 'j1', title: 'Design Intern', salary: null },
        company: { id: 'c1', name: 'Công ty A', location: null },
        status: 'preparing',
        applied_on: null,
        cv_version: null,
      },
    ],
  })
  assert.ok(html.includes('href="/applications?application_id=a1"'))
  assert.ok(html.includes('Chuẩn bị ứng tuyển'))
  assert.ok(!html.includes('null'))
})
