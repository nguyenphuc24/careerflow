import { Link, NavLink } from 'react-router'
import logo from '../../assets/logo.svg'
import { Icon } from '../ui/Icon'
import { UserBlock } from './UserBlock'

const navGroups = [
  { label: 'Chính', items: [{ to: '/', icon: 'dashboard', label: 'Tổng quan' }] },
  {
    label: 'Theo dõi',
    items: [
      { to: '/jobs', icon: 'work', label: 'Cơ hội việc làm' },
      { to: '/applications', icon: 'description', label: 'Hồ sơ ứng tuyển' },
      { to: '/schedule', icon: 'event_available', label: 'Quản lý lịch trình' },
      { to: '/companies', icon: 'apartment', label: 'Công ty' },
    ],
  },
  {
    label: 'Công cụ',
    items: [
      { to: '/stats', icon: 'bar_chart', label: 'Thống kê hành trình' },
      { to: '/settings', icon: 'settings', label: 'Hồ sơ & Cài đặt' },
    ],
  },
]

type SidebarProps = {
  collapsed?: boolean
  buttonIcon: string
  buttonLabel: string
  onButtonClick: () => void
}

/** Nội dung thanh bên, dùng chung cho sidebar desktop và drawer. */
export function Sidebar({ collapsed = false, buttonIcon, buttonLabel, onButtonClick }: SidebarProps) {
  const labelClass = collapsed ? 'sr-only' : ''

  return (
    <div className="flex h-full flex-col bg-card">
      <div
        className={`flex h-16 shrink-0 items-center border-b border-border ${collapsed ? 'justify-center' : 'justify-between px-5'}`}
      >
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2.5 font-heading text-xl font-semibold">
            <img src={logo} alt="" width={26} height={20} />
            nextoffer
          </Link>
        )}
        <button
          type="button"
          aria-label={buttonLabel}
          onClick={onButtonClick}
          className="inline-flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink"
        >
          <Icon name={buttonIcon} />
        </button>
      </div>

      <nav
        // pb trong drawer: đủ chỗ cuộn mục cuối lên trên thông báo đang hiện.
        aria-label="Điều hướng chính"
        className={`flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto ${collapsed ? 'p-2' : 'p-4 max-lg:pb-52'}`}
      >
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p
                aria-hidden="true"
                className="mb-2 px-3 text-xs font-semibold tracking-[0.5px] text-muted uppercase"
              >
                {group.label}
              </p>
            )}
            <ul aria-label={group.label} className="flex flex-col gap-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-md py-2 font-medium transition-colors ${collapsed ? 'h-9 justify-center' : 'px-3'} ${isActive ? 'bg-subtle text-ink' : 'text-ink-2 hover:bg-subtle hover:text-ink'}`
                    }
                  >
                    <Icon name={item.icon} />
                    <span className={labelClass}>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <UserBlock collapsed={collapsed} />
    </div>
  )
}
