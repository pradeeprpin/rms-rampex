import React from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useFinanceSummary, invoiceAPI, expenseAPI, useAccounts } from '../../api/hooks'
import { PageHeader, StatsGrid, StatCard, Badge, formatCurrency, formatDate } from '../../components/common'
import { useAuth } from '../../context/AuthContext'

const monthlyData = [
  { month: 'Nov', invoiced: 320000, expenses: 140000 },
  { month: 'Dec', invoiced: 450000, expenses: 180000 },
  { month: 'Jan', invoiced: 380000, expenses: 160000 },
  { month: 'Feb', invoiced: 510000, expenses: 220000 },
  { month: 'Mar', invoiced: 620000, expenses: 260000 },
  { month: 'Apr', invoiced: 480000, expenses: 210000 },
]

export default function FinanceDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: finStats }      = useFinanceSummary()
  const { data: recentInvoices }= invoiceAPI.useList({})
  const { data: recentExpenses }= expenseAPI.useList()
  const { data: accounts }      = useAccounts()

  const totalInvoiced   = finStats?.invoiceStats?.reduce((s, i) => s + i.total, 0) || 0
  const totalPaid       = finStats?.invoiceStats?.find(i => i._id === 'paid')?.total || 0
  const totalPending    = finStats?.invoiceStats?.find(i => i._id === 'sent')?.total || 0
  const totalExpenses   = finStats?.totalExpenses || 0
  const totalBalance    = accounts?.reduce((s, a) => s + a.currentBalance, 0) || 0

  return (
    <div>
      <PageHeader title={`Finance Overview`} subtitle={`Welcome, ${user?.name?.split(' ')[0]}`} />

      <StatsGrid>
        <StatCard label="Total Invoiced"    value={formatCurrency(totalInvoiced)} sub="All time" />
        <StatCard label="Collected"         value={formatCurrency(totalPaid)}     sub="Paid invoices" accent="text-green-700" />
        <StatCard label="Outstanding"       value={formatCurrency(totalPending)}  sub="Pending payment" accent="text-red-600" />
        <StatCard label="Total Expenses"    value={formatCurrency(totalExpenses)} sub="All categories" accent="text-amber-600" />
      </StatsGrid>

      {/* Bank Accounts */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {accounts?.map(acc => (
          <div key={acc._id} className="card p-4 cursor-pointer hover:border-brand transition-colors" onClick={() => navigate('/finance/cashbook')}>
            <div className="text-xs text-gray-400 font-mono mb-1">{acc.type.toUpperCase()} · {acc.bankName || ''}</div>
            <div className="text-sm font-medium mb-1">{acc.name}</div>
            <div className={`font-display font-bold text-xl ${acc.currentBalance >= 0 ? 'text-green-700' : 'text-red-600'}`}>
              {formatCurrency(acc.currentBalance)}
            </div>
          </div>
        ))}
        {!accounts?.length && (
          <div className="card p-4 col-span-3 text-center text-gray-400 text-sm">No bank accounts set up yet</div>
        )}
      </div>

      {/* Chart */}
      <div className="card p-5 mb-6">
        <h2 className="section-title mb-4">Invoiced vs Expenses (6 months)</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={monthlyData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0eeea" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip formatter={v => formatCurrency(v)} />
            <Bar dataKey="invoiced" fill="#1a1916" radius={[3,3,0,0]} name="Invoiced" />
            <Bar dataKey="expenses" fill="#c1121f" radius={[3,3,0,0]} name="Expenses" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">Recent Invoices</h2>
            <button onClick={() => navigate('/finance/invoices')} className="text-xs text-gray-400 hover:text-brand">View all →</button>
          </div>
          <div className="divide-y divide-gray-100">
            {recentInvoices?.slice(0,5).map(inv => (
              <div key={inv._id} className="flex items-center justify-between px-4 py-3 hover:bg-surface-2">
                <div>
                  <div className="text-sm font-mono font-medium">{inv.invoiceNumber}</div>
                  <div className="text-xs text-gray-400">{inv.client?.name} · {formatDate(inv.issueDate)}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold font-mono">{formatCurrency(inv.total)}</div>
                  <Badge status={inv.status} />
                </div>
              </div>
            ))}
            {!recentInvoices?.length && <p className="text-sm text-gray-400 p-4 text-center">No invoices yet</p>}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">Recent Expenses</h2>
            <button onClick={() => navigate('/finance/expenses')} className="text-xs text-gray-400 hover:text-brand">View all →</button>
          </div>
          <div className="divide-y divide-gray-100">
            {recentExpenses?.slice(0,5).map(exp => (
              <div key={exp._id} className="flex items-center justify-between px-4 py-3 hover:bg-surface-2">
                <div>
                  <div className="text-sm font-medium">{exp.description}</div>
                  <div className="text-xs text-gray-400 capitalize">{exp.category} · {formatDate(exp.date)}</div>
                </div>
                <div className="text-sm font-mono font-semibold text-red-600">{formatCurrency(exp.amount)}</div>
              </div>
            ))}
            {!recentExpenses?.length && <p className="text-sm text-gray-400 p-4 text-center">No expenses yet</p>}
          </div>
        </div>
      </div>

      <div className="card p-5 mt-6">
        <h2 className="section-title mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => navigate('/finance/invoices/new')} className="btn btn-primary">+ New Invoice</button>
          <button onClick={() => navigate('/finance/expenses')}     className="btn btn-outline">Log Expense</button>
          <button onClick={() => navigate('/finance/cashbook')}     className="btn btn-outline">Cashbook</button>
          <button onClick={() => navigate('/travel')}               className="btn btn-outline">Approve Travel Claims</button>
        </div>
      </div>
    </div>
  )
}
