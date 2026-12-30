import { createBrowserRouter } from 'react-router'
import { RequireAuth, SessionGate } from './components/auth/SessionGate'
import { AppShell } from './components/shell/AppShell'
import { Companies } from './pages/Companies'
import { ComingSoon } from './pages/ComingSoon'
import { Login } from './pages/Login'
import { NotFound } from './pages/NotFound'
import { Settings } from './pages/Settings'

// handle.title là tiêu đề trang trên header và tab trình duyệt.
export const router = createBrowserRouter([
  {
    element: <SessionGate />,
    children: [
      { path: '/login', element: <Login /> },
      {
        element: (
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        ),
        children: [
          { path: '/', element: <ComingSoon />, handle: { title: 'Tổng quan' } },
          { path: '/companies', element: <Companies />, handle: { title: 'Quản lý công ty' } },
          { path: '/jobs', element: <ComingSoon />, handle: { title: 'Cơ hội việc làm' } },
          { path: '/applications', element: <ComingSoon />, handle: { title: 'Hồ sơ ứng tuyển' } },
          { path: '/schedule', element: <ComingSoon />, handle: { title: 'Quản lý lịch trình' } },
          { path: '/stats', element: <ComingSoon />, handle: { title: 'Thống kê hành trình' } },
          { path: '/settings', element: <Settings />, handle: { title: 'Hồ sơ & Cài đặt' } },
          { path: '*', element: <NotFound />, handle: { title: 'Không tìm thấy trang' } },
        ],
      },
    ],
  },
])
