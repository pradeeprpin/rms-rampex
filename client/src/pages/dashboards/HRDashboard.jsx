import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useLeaves, employeeAPI, travelAPI } from '../../api/hooks'
import { PageHeader, StatsGrid, StatCard, Badge, formatDate, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'

export default function HRDashboard() {
  const navigate = useNavigate()
  const { user }  = useAuth()
  const { data: pendingLeaves }  = useLeaves({ status: 'pending' })
  const { data: employees }      = employeeAPI.useList({})
  const { data: pendingTravels } = travelAPI.useList({ status: 'pending' })

  const active     = employees?.filter(e => e.status === 'active').length || 0
  const permanent  = employees?.filter(e => e.type === 'permanent').length || 0
  const freelance  = employees?.filter(e => e.type === 'freelance').length || 0
  const onLeave    = employees?.filter(e => e.status === 'on_leave').length || 0

  return (
    <div>
      <PageHeader title={`Welcome, ${user?.name?.split(' ')[0]} 👋`} subtitle="HR Operations Overview" />

      <StatsGrid>
        <StatCard label="Total Employees"   value={employees?.length || 0} sub="Staff + Trainers" />
        <StatCard label="Active"            value={active}     sub="Working today" accent="text-green-700" />
        <StatCard label="Leave Requests"    value={pendingLeaves?.length || 0} sub="Awaiting approval" accent="text-amber-600" />
        <StatCard label="Travel Claims"     value={pendingTravels?.length || 0} sub="Pending approval" accent="text-blue-700" />
      </StatsGrid>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard label="Permanent Staff"    value={permanent}  sub="Full-time" />
        <StatCard label="Freelance Trainers" value={freelance}  sub="Contract" />
        <StatCard label="On Leave Today"     value={onLeave}    sub="Absent" accent="text-red-600" />
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Pending Leaves */}
        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">⏳ Pending Leave Requests</h2>
            <button onClick={() => navigate('/hr/leaves')} className="text-xs text-gray-400 hover:text-brand">Manage →</button>
          </div>
          <div className="divide-y divide-gray-100">
            {!pendingLeaves?.length
              ? <p className="text-sm text-gray-400 p-6 text-center">No pending requests 🎉</p>
              : pendingLeaves.slice(0,5).map(lv => (
                <div key={lv._id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="text-sm font-medium">{lv.employee?.name}</div>
                    <div className="text-xs text-gray-400 capitalize">{lv.type} · {lv.days} day(s) · {formatDate(lv.fromDate)}</div>
                  </div>
                  <button onClick={() => navigate('/hr/leaves')} className="btn btn-outline btn-sm">Review</button>
                </div>
              ))
            }
          </div>
        </div>

        {/* Pending Travel Claims */}
        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">🚗 Pending Travel Claims</h2>
            <button onClick={() => navigate('/travel')} className="text-xs text-gray-400 hover:text-brand">Manage →</button>
          </div>
          <div className="divide-y divide-gray-100">
            {!pendingTravels?.length
              ? <p className="text-sm text-gray-400 p-6 text-center">No pending claims</p>
              : pendingTravels.slice(0,5).map(t => (
                <div key={t._id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="text-sm font-medium">{t.employee?.name}</div>
                    <div className="text-xs text-gray-400">{t.purpose} · {t.totalKm} km</div>
                  </div>
                  <button onClick={() => navigate('/travel')} className="btn btn-outline btn-sm">Review</button>
                </div>
              ))
            }
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card p-5 mt-6">
        <h2 className="section-title mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => navigate('/employees/new')}      className="btn btn-primary">+ Add Employee</button>
          <button onClick={() => navigate('/hr/leaves')}   className="btn btn-outline">Manage Leaves</button>
          <button onClick={() => navigate('/payroll')}  className="btn btn-outline">Run Payroll</button>
          <button onClick={() => navigate('/employees')}   className="btn btn-outline">Skill Matrix</button>
          <button onClick={() => navigate('/travel')}              className="btn btn-outline">Travel Claims</button>
          <button onClick={() => navigate('/freelancers')} className="btn btn-outline">Trainer Payments</button>
        </div>
      </div>
    </div>
  )
}
