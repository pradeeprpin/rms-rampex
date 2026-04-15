import React from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { useTmsStats, useFinanceSummary, invoiceAPI, tmsAPI } from '../api/hooks'
import { PageHeader, StatCard, StatsGrid, Badge, formatCurrency, formatDate, Spinner } from '../components/common'
import { useAuth } from '../context/AuthContext'

const revenueData = [
  { month: 'Nov', revenue: 320000, profit: 180000 },
  { month: 'Dec', revenue: 450000, profit: 240000 },
  { month: 'Jan', revenue: 380000, profit: 200000 },
  { month: 'Feb', revenue: 510000, profit: 290000 },
  { month: 'Mar', revenue: 620000, profit: 360000 },
  { month: 'Apr', revenue: 480000, profit: 270000 },
]

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data: tmsStats, isLoading: tmsLoading } = useTmsStats()
  const { data: finStats } = useFinanceSummary()
  const { data: recentEngagements } = tmsAPI.useList({ limit: 5 })
  const { data: recentInvoices } = invoiceAPI.useList({ limit: 5 })

  const totalRevenue = finStats?.invoiceStats?.reduce((s, i) => s + i.total, 0) || 0
  const pendingInvoices = finStats?.invoiceStats?.find(i => i._id === 'sent')?.total || 0

  return (
    <div>
      <PageHeader
        title={`Good morning, ${user?.name?.split(' ')[0]} 👋`}
        subtitle="Here's what's happening with RAMPeX today."
      />

      <StatsGrid>
        <StatCard label="Total Engagements" value={tmsLoading ? '...' : tmsStats?.total || 0} sub="All time" />
        <StatCard label="In Progress"        value={tmsLoading ? '...' : tmsStats?.inProgress || 0} sub="Active now" accent="text-accent-amber" />
        <StatCard label="Total Revenue"      value={formatCurrency(totalRevenue)} sub="Invoiced to date" accent="text-accent-green" />
        <StatCard label="Pending Collections" value={formatCurrency(pendingInvoices)} sub="Outstanding invoices" accent="text-accent-red" />
      </StatsGrid>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Revenue chart */}
        <div className="card p-5">
          <h2 className="section-title mb-4">Revenue vs Profit (6 months)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fontFamily: 'DM Mono' }} />
              <YAxis tick={{ fontSize: 11, fontFamily: 'DM Mono' }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="#1a1916" radius={[3,3,0,0]} name="Revenue" />
              <Bar dataKey="profit"  fill="#2d6a4f" radius={[3,3,0,0]} name="Profit" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent invoices */}
        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">Recent Invoices</h2>
            <button onClick={() => navigate('/finance/invoices')} className="text-xs text-gray-400 hover:text-brand">View all →</button>
          </div>
          <div className="divide-y divide-gray-100">
            {!recentInvoices?.length ? (
              <p className="text-sm text-gray-400 p-4 text-center">No invoices yet</p>
            ) : recentInvoices.slice(0,5).map(inv => (
              <div key={inv._id} className="flex items-center justify-between px-4 py-3 hover:bg-surface-2 cursor-pointer"
                onClick={() => navigate('/finance/invoices')}>
                <div>
                  <div className="text-sm font-medium">{inv.invoiceNumber}</div>
                  <div className="text-xs text-gray-400">{inv.client?.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold font-mono">{formatCurrency(inv.total)}</div>
                  <Badge status={inv.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent engagements */}
      <div className="card">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="section-title">Recent Engagements</h2>
          <button onClick={() => navigate('/tms')} className="text-xs text-gray-400 hover:text-brand">View all →</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface-3">
              <tr>
                <th className="table-th">ID</th>
                <th className="table-th">Course</th>
                <th className="table-th">Client</th>
                <th className="table-th">Dates</th>
                <th className="table-th">Status</th>
                <th className="table-th">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {!recentEngagements?.length ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400 text-sm">No engagements yet. <button onClick={() => navigate('/tms/new')} className="text-brand underline">Create one →</button></td></tr>
              ) : recentEngagements.slice(0,5).map(e => (
                <tr key={e._id} className="table-tr" onClick={() => navigate(`/tms/${e._id}`)}>
                  <td className="table-td font-mono text-xs">{e.engagementId}</td>
                  <td className="table-td font-medium">{e.courseName}</td>
                  <td className="table-td text-gray-500">{e.client?.name}</td>
                  <td className="table-td text-xs text-gray-500">{formatDate(e.startDate)}</td>
                  <td className="table-td"><Badge status={e.status} /></td>
                  <td className="table-td font-mono text-sm">{formatCurrency(e.financials?.billedAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
