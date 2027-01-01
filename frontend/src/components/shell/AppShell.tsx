import { useState } from 'react'
import { Outlet } from 'react-router'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen">
      <a
        href="#main"
        className="sr-only rounded-md bg-primary px-3.5 py-2 text-xs font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3.5 focus:py-2"
      >
        Bỏ qua điều hướng
      </a>
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-border lg:block ${collapsed ? 'w-16' : 'w-60'}`}
      >
        <Sidebar
          collapsed={collapsed}
          buttonIcon="dock_to_left"
          buttonLabel={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
          onButtonClick={() => setCollapsed(!collapsed)}
        />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main id="main" tabIndex={-1} className="stagger flex flex-1 flex-col gap-5 p-6 outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
