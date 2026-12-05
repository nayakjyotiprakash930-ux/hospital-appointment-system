import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarPlus,
  PanelLeftClose,
  PanelLeftOpen,
  HeartPulse,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/patients', label: 'Patients', icon: Users, end: false },
  { to: '/doctors', label: 'Doctors', icon: Stethoscope, end: false },
  { to: '/appointments', label: 'Appointments', icon: CalendarPlus, end: false },
]

export default function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }) {
  return (
    <>
      <div
        className={`sidebar-overlay${mobileOpen ? ' visible' : ''}`}
        onClick={onCloseMobile}
      />
      <aside
        className={`sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' open' : ''}`}
        aria-label="Main navigation"
      >
        <div className="sidebar-brand">
          <span className="brand-icon">
            <HeartPulse size={20} />
          </span>
          <span className="brand-text">
            CareConnect
            <span>Front Desk Portal</span>
          </span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `sidebar-link${isActive ? ' active' : ''}`
              }
              onClick={onCloseMobile}
            >
              <Icon size={19} />
              <span className="link-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-toggle"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            <span className="sidebar-toggle-label">Collapse</span>
          </button>
        </div>
      </aside>
    </>
  )
}
