import React from 'react'
import { Loader2 } from 'lucide-react'

export function Spinner({ className = 'h-8 w-8' }) {
  return <Loader2 className={`animate-spin text-gray-400 ${className}`} />
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

export function StatsGrid({ children }) {
  return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">{children}</div>
}

export function StatCard({ label, value, sub, accent }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className={`stat-value ${accent || ''}`}>{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

export function Table({ columns, data, onRowClick, loading, emptyText = 'No records found' }) {
  if (loading) return <div className="flex justify-center py-12"><Spinner /></div>
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-surface-3">
            <tr>{columns.map(c => <th key={c.key} className="table-th">{c.label}</th>)}</tr>
          </thead>
          <tbody>
            {!data?.length ? (
              <tr><td colSpan={columns.length} className="text-center py-12 text-gray-400">{emptyText}</td></tr>
            ) : data.map((row, i) => (
              <tr key={row._id || i} className={`table-tr ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={() => onRowClick?.(row)}>
                {columns.map(c => (
                  <td key={c.key} className="table-td">
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col z-10">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="section-title">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none">&times;</button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
        {footer && <div className="p-4 border-t border-gray-200 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  )
}

export function FormField({ label, error, children }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      {children}
      {error && <p className="text-xs text-accent-red mt-1">{error}</p>}
    </div>
  )
}

export function Badge({ status }) {
  const map = {
    active: 'badge-green', inactive: 'badge-gray', on_leave: 'badge-amber',
    planned: 'badge-gray', confirmed: 'badge-blue', in_progress: 'badge-amber',
    completed: 'badge-green', invoiced: 'badge-teal', closed: 'badge-gray',
    pending: 'badge-amber', approved: 'badge-green', rejected: 'badge-red',
    paid: 'badge-green', unpaid: 'badge-red', partial: 'badge-amber',
    draft: 'badge-gray', sent: 'badge-blue', overdue: 'badge-red',
    reimbursed: 'badge-green', won: 'badge-green', lost: 'badge-red',
    inquiry: 'badge-gray', proposal_sent: 'badge-blue', negotiation: 'badge-amber',
    permanent: 'badge-blue', freelance: 'badge-teal',
    online: 'badge-blue', onsite: 'badge-teal', hybrid: 'badge-amber',
  }
  const label = status?.replace(/_/g,' ')
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{label}</span>
}

export function Avatar({ name, size = 8, colorIndex = 0 }) {
  const colors = ['bg-accent-green','bg-accent-blue','bg-purple-600','bg-accent-amber','bg-accent-teal','bg-accent-red','bg-blue-500','bg-green-600']
  const initials = name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || '?'
  return (
    <div className={`w-${size} h-${size} rounded-full ${colors[colorIndex % colors.length]} flex items-center justify-center text-white font-semibold text-xs shrink-0`}>
      {initials}
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="relative">
      <input value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="input pl-9 w-64" />
      <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>
  )
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon || '📭'}</div>
      <h3 className="font-semibold text-gray-700 mb-1">{title || 'No data'}</h3>
      {description && <p className="text-sm text-gray-400 mb-4">{description}</p>}
      {action}
    </div>
  )
}

export function formatCurrency(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)
}

export function formatDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
