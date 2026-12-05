import { Link } from 'react-router-dom'
import { ChevronRight, Menu } from 'lucide-react'

export default function Header({ title, breadcrumbs, onToggleMobileNav }) {
  return (
    <header className="header">
      <div className="header-top">
        <button
          type="button"
          className="menu-btn"
          onClick={onToggleMobileNav}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <h1 className="header-title">{title}</h1>
      </div>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1
          return (
            <span
              key={`${crumb.label}-${index}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {crumb.to && !isLast ? (
                <Link to={crumb.to}>{crumb.label}</Link>
              ) : (
                <span className={isLast ? 'crumb-current' : undefined}>
                  {crumb.label}
                </span>
              )}
              {!isLast && (
                <span className="crumb-separator" aria-hidden="true">
                  <ChevronRight size={13} />
                </span>
              )}
            </span>
          )
        })}
      </nav>
    </header>
  )
}
