import React from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useTmsStats, useFinanceSummary, invoiceAPI, tmsAPI } from '../../api/hooks'
import { PageHeader, StatCard, StatsGrid, Badge, formatCurrency, formatDate, Spinner } from '../../components/common'

const revenueData = [
  { month: 'Nov', revenue: 320000, profit: 180000 },
  { month: 'Dec', revenue: 450000, profit: 240000 },
  { month: 'Jan', revenue: 380000, profit: 200000 },
  { month: 'Feb', revenue: 510000, profit: 290000 },
  { month: 'Mar', revenue: 620000, profit: 360000 },
  { month: 'Apr', revenue: 480000, profit: 270000 },
]

const pipelineData = [
  { name: 'Inquiry', value: 4, color: '#9ca3af' },
  { name: 'Proposal', value: 3, color: '#3b82f6' },
  { name: 'Negotiation', value: 2, color: '#f59e0b' },
  { name: 'Won', value: 8, color: '#10b981' },
]

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { data: tmsStats, isLoading: tmsLoading } = useTmsStats()
  const { data: finStats } = useFinanceSummary()
  const { data: recentEngagements } = tmsAPI.useList({})
  const { data: recentInvoices }    = invoiceAPI.useList({})

  const totalRevenue      = finStats?.invoiceStats?.reduce((s, i) => s + i.total, 0) || 0
  const pendingInvoices   = finStats?.invoiceStats?.find(i => i._id === 'sent')?.total || 0
  const accountBalances   = finStats?.accounts?.reduce((s, a) => s + a.currentBalance, 0) || 0

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Full business overview — RAMPeX" />

      <StatsGrid>
        <StatCard label="Total Engagements"    value={tmsLoading ? '…' : tmsStats?.total || 0}       sub="All time" />
        <StatCard label="Active Engagements"   value={tmsLoading ? '…' : tmsStats?.inProgress || 0}  sub="In progress now" accent="text-amber-600" />
        <StatCard label="Total Revenue"        value={formatCurrency(totalRevenue)}                    sub="Invoiced to date" accent="text-green-700" />
        <StatCard label="Pending Collections"  value={formatCurrency(pendingInvoices)}                 sub="Outstanding" accent="text-red-600" />
      </StatsGrid>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard label="Cash & Bank Balance" value={formatCurrency(accountBalances)} sub="Across all accounts" accent="text-blue-700" />
        <StatCard label="Total Expenses"      value={formatCurrency(finStats?.totalExpenses || 0)} sub="All categories" accent="text-red-600" />
        <StatCard label="Completed This Month" value={tmsStats?.completed || 0} sub="Engagements" />
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="card p-5">
          <h2 className="section-title mb-4">Revenue vs Profit (6 months)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0eeea" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fontFamily: 'DM Mono' }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="#1a1916" radius={[3,3,0,0]} name="Revenue" />
              <Bar dataKey="profit"  fill="#2d6a4f" radius={[3,3,0,0]} name="Profit" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="section-title mb-4">Sales Pipeline</h2>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={pipelineData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                  {pipelineData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 flex-1">
              {pipelineData.map(p => (
                <div key={p.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: p.color }} />
                    <span className="text-gray-600">{p.name}</span>
                  </div>
                  <span className="font-semibold font-mono">{p.value}</span>
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => navigate('/crm/pipeline')} className="btn btn-outline btn-sm mt-3 w-full justify-center">View Full Pipeline →</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">Recent Engagements</h2>
            <button onClick={() => navigate('/tms')} className="text-xs text-gray-400 hover:text-brand">View all →</button>
          </div>
          <div className="divide-y divide-gray-100">
            {recentEngagements?.slice(0,5).map(e => (
              <div key={e._id} className="flex items-center justify-between px-4 py-3 hover:bg-surface-2 cursor-pointer" onClick={() => navigate(`/tms/${e._id}`)}>
                <div>
                  <div className="text-sm font-medium truncate max-w-[160px]">{e.courseName}</div>
                  <div className="text-xs text-gray-400">{e.client?.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono">{formatCurrency(e.financials?.billedAmount)}</div>
                  <Badge status={e.status} />
                </div>
              </div>
            ))}
            {!recentEngagements?.length && <p className="text-sm text-gray-400 p-4 text-center">No engagements yet</p>}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">Recent Invoices</h2>
            <button onClick={() => navigate('/finance/invoices')} className="text-xs text-gray-400 hover:text-brand">View all →</button>
          </div>
          <div className="divide-y divide-gray-100">
            {recentInvoices?.slice(0,5).map(inv => (
              <div key={inv._id} className="flex items-center justify-between px-4 py-3 hover:bg-surface-2 cursor-pointer" onClick={() => navigate('/finance/invoices')}>
                <div>
                  <div className="text-sm font-medium font-mono">{inv.invoiceNumber}</div>
                  <div className="text-xs text-gray-400">{inv.client?.name}</div>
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
      </div>
    </div>
  )
}
