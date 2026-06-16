import React from 'react'
import { NavLink } from 'react-router-dom'

interface NavItem {
  path: string
  label: string
  icon: React.ReactNode
}

const navItems: NavItem[] = [
  {
    path: '/device',
    label: 'Device',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-5 h-5">
        <path d="M12 2C8 2 6 6 6 10v8a2 2 0 002 2h8a2 2 0 002-2v-8c0-4-2-8-6-8z" strokeLinecap="round" />
        <circle cx="12" cy="8" r="1.5" fill="currentColor" stroke="none" />
        <path d="M9 14h6M9 17h4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    path: '/dpi',
    label: 'DPI',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-5 h-5">
        <path d="M3 12h18M3 6l9-3 9 3M3 18l9 3 9-3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    path: '/buttons',
    label: 'Buttons',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-5 h-5">
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="8" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
        <rect x="13" y="13" width="8" height="8" rx="2" />
      </svg>
    ),
  },
  {
    path: '/macros',
    label: 'Macros',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-5 h-5">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    path: '/profiles',
    label: 'Profiles',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-5 h-5">
        <path d="M4 6h16M4 10h16M4 14h10M4 18h8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    path: '/debug',
    label: 'Debug',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="w-5 h-5">
        <path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
]

export default function Sidebar() {
  return (
    <aside className="w-16 flex flex-col items-center py-4 gap-1 bg-surface-100 border-r border-surface-300 flex-shrink-0">
      <div className="w-8 h-8 rounded-xl bg-accent/20 flex items-center justify-center mb-4">
        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-accent" stroke="currentColor" strokeWidth={2}>
          <path d="M12 2C8 2 6 6 6 10v8a2 2 0 002 2h8a2 2 0 002-2v-8c0-4-2-8-6-8z" strokeLinecap="round" />
        </svg>
      </div>

      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          title={item.label}
          className={({ isActive }) =>
            `w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150 group relative
            ${isActive
              ? 'bg-accent/15 text-accent shadow-glow'
              : 'text-gray-500 hover:text-gray-300 hover:bg-surface-300'
            }`
          }
        >
          {item.icon}
          <span className="absolute left-14 bg-surface-200 text-white text-xs px-2 py-1 rounded-lg
            opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50
            border border-surface-400 transition-opacity duration-150">
            {item.label}
          </span>
        </NavLink>
      ))}
    </aside>
  )
}
