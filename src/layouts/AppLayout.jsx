import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import '../styles/app.css'

const ROUTE_META = {
  '/': {
    title: 'Hospital Dashboard',
    breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Dashboard' }],
  },
  '/patients': {
    title: 'Patient Management',
    breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Patients' }],
  },
  '/doctors': {
    title: 'Doctor Management',
    breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Doctors' }],
  },
  '/appointments': {
    title: 'Appointment Management',
    breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Appointments' }],
  },
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  const meta = ROUTE_META[pathname] || {
    title: 'CareConnect',
    breadcrumbs: [{ label: 'Home', to: '/' }],
  }

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className={`app-main${collapsed ? ' sidebar-collapsed' : ''}`}>
        <Header
          title={meta.title}
          breadcrumbs={meta.breadcrumbs}
          onToggleMobileNav={() => setMobileOpen((open) => !open)}
        />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
