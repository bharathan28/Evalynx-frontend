import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, User, Upload, Play, Clock,
  Settings, LogOut, Zap, ChevronRight,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/resume-upload', icon: Upload, label: 'Resume' },
  { to: '/interview/setup', icon: Play, label: 'New Interview' },
  { to: '/history', icon: Clock, label: 'History' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function DashboardLayout({ children, title, subtitle }) {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-bg-surface border-r border-bg-border flex flex-col">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-bg-border">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-accent rounded flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-semibold text-tx text-sm">InterviewAI</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV.map(({ to, icon: Icon, label }) => {
            const active = pathname === to || pathname.startsWith(to + '/')
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
                  active
                    ? 'bg-accent-muted text-accent'
                    : 'text-tx-muted hover:text-tx hover:bg-bg-elevated'
                }`}
              >
                <Icon size={15} />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* User footer */}
        <div className="px-3 py-4 border-t border-bg-border">
          <div className="flex items-center gap-3 px-3 py-2 rounded hover:bg-bg-elevated cursor-pointer group"
            onClick={handleLogout}
          >
            <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-tx truncate">{user?.name}</p>
              <p className="text-xs text-tx-muted truncate">{user?.email}</p>
            </div>
            <LogOut size={13} className="text-tx-muted group-hover:text-danger transition-colors flex-shrink-0" />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b border-bg-border px-8 flex items-center justify-between flex-shrink-0">
          <div>
            {title && <h1 className="text-base font-semibold text-tx">{title}</h1>}
            {subtitle && <p className="text-xs text-tx-muted">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2 text-xs text-tx-muted">
            <span>Dashboard</span>
            {title && <><ChevronRight size={12} /><span className="text-tx">{title}</span></>}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  )
}
