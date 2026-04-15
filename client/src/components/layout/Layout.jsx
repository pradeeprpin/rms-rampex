import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, BookOpen, Receipt, Users, Briefcase, Car,
  ChevronDown, ChevronRight, LogOut, Menu, X, GitBranch,
  DollarSign, PiggyBank, CreditCard, UserCheck, CalendarDays,
  Banknote, BarChart3
} from 'lucide-react'

const nav = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/', exact: true },
  {
    label: 'Training (TMS)', icon: BookOpen, base: '/tms',
    children: [{ label: 'All Engagements', to: '/tms' }]
  },
  {
    label: 'Finance', icon: DollarSign, base: '/finance',
    roles: ['admin','finance'],
    children: [
      { label: 'Invoices',  to: '/finance/invoices' },
      { label: 'Expenses',  to: '/finance/expenses' },
      { label: 'Cashbook',  to: '/finance/cashbook' }
    ]
  },
  {
    label: 'CRM', icon: Briefcase, base: '/crm',
    roles: ['admin','bdm','hr','finance'],
    children: [
      { label: 'Clients',  to: '/crm' },
      { label: 'Pipeline', to: '/crm/pipeline' }
    ]
  },
  {
    label: 'HR', icon: Users, base: '/hr',
    roles: ['admin','hr','trainer'],
    children: [
      { label: 'Directory',     to: '/hr' },
      { label: 'Skill Matrix',  to: '/hr/skills' },
      { label: 'Leave Mgmt',    to: '/hr/leaves', roles: ['admin','hr'] },
      { label: 'Payroll',       to: '/hr/payroll', roles: ['admin','hr','finance'] }
    ]
  },
  {
    label: 'Travel', icon: Car, base: '/travel',
    children: [{ label: 'Travel Logs', to: '/travel' }]
  }
]

function NavItem({ item, userRole, collapsed }) {
  const [open, setOpen] = useState(false)
  if (item.roles && !item.roles.includes(userRole)) return null

  if (!item.children) {
    return (
      <NavLink to={item.to} end={item.exact}
        className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
        <item.icon size={16} className="shrink-0" />
        {!collapsed && <span>{item.label}</span>}
      </NavLink>
    )
  }

  const visibleChildren = item.children.filter(c => !c.roles || c.roles.includes(userRole))
  if (!visibleChildren.length) return null

  return (
    <div>
      <button onClick={() => setOpen(!open)} className="sidebar-item w-full justify-between">
        <div className="flex items-center gap-2.5">
          <item.icon size={16} className="shrink-0" />
          {!collapsed && <span>{item.label}</span>}
        </div>
        {!collapsed && (open ? <ChevronDown size={13}/> : <ChevronRight size={13}/>)}
      </button>
      {open && !collapsed && (
        <div className="ml-6 mt-0.5 flex flex-col gap-0.5 border-l border-white/10 pl-3">
          {visibleChildren.map(c => (
            <NavLink key={c.to} to={c.to} end
              className={({ isActive }) => `sidebar-item text-xs py-1.5 ${isActive ? 'active' : ''}`}>
              {c.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`bg-brand flex flex-col transition-all duration-200 shrink-0 ${collapsed ? 'w-16' : 'w-56'} hidden md:flex`}>
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          {!collapsed && (
            <div>
              <div className="font-display font-black text-xl text-white tracking-tight">RMS</div>
              <div className="text-xs text-white/30 font-mono tracking-widest">RAMPEX</div>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="text-white/40 hover:text-white ml-auto">
            <Menu size={18} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-2 flex flex-col gap-0.5">
          {nav.map(item => <NavItem key={item.label} item={item} userRole={user?.role} collapsed={collapsed} />)}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className={`flex items-center gap-2 ${collapsed ? 'justify-center' : ''}`}>
            <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-xs font-bold text-white shrink-0">{initials}</div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-white truncate">{user?.name}</div>
                <div className="text-xs text-white/40 capitalize">{user?.role}</div>
              </div>
            )}
            <button onClick={() => { logout(); navigate('/login') }} className="text-white/40 hover:text-white shrink-0">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-56 bg-brand flex flex-col h-full z-10">
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="font-display font-black text-xl text-white">RMS</div>
              <button onClick={() => setMobileOpen(false)} className="text-white/40"><X size={18}/></button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2 flex flex-col gap-0.5">
              {nav.map(item => <NavItem key={item.label} item={item} userRole={user?.role} collapsed={false} />)}
            </nav>
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 h-14 flex items-center px-4 gap-3 shrink-0">
          <button onClick={() => setMobileOpen(true)} className="md:hidden text-gray-500"><Menu size={20}/></button>
          <div className="flex-1" />
          <span className="text-xs font-mono text-gray-400 capitalize bg-gray-100 px-2 py-1 rounded">{user?.role}</span>
          <span className="text-sm font-medium text-gray-700">{user?.name}</span>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
