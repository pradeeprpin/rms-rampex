import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { tmsAPI, useLeaves } from '../../api/hooks'
import api from '../../api/axios'
import { useQueryClient } from '@tanstack/react-query'
import { PageHeader, Badge, Modal, FormField, formatDate, formatCurrency, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function TrainerDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [showLeave, setShowLeave] = useState(false)
  const qc = useQueryClient()
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  // Trainer sees only their own engagements (filtered server-side by employeeRef)
  const { data: engagements, isLoading } = tmsAPI.useList({})
  const { data: myLeaves } = useLeaves({})

  const upcoming  = engagements?.filter(e => ['confirmed','in_progress','planned'].includes(e.status)) || []
  const completed = engagements?.filter(e => e.status === 'completed') || []
  const totalEarned = engagements?.filter(e => e.financials?.trainerPayStatus === 'paid')
    .reduce((s, e) => s + (e.financials?.trainerFee || 0), 0) || 0
  const pendingPay  = engagements?.filter(e => e.status === 'completed' && e.financials?.trainerPayStatus === 'pending')
    .reduce((s, e) => s + (e.financials?.trainerFee || 0), 0) || 0

  const onApplyLeave = async data => {
    try {
      const from = new Date(data.fromDate), to = new Date(data.toDate)
      const days = Math.ceil((to - from) / (1000*60*60*24)) + 1
      // Trainer applies leave for themselves — employee field set server-side via employeeRef
      await api.post('/hr/leaves', { ...data, days, employee: user.employeeRef })
      qc.invalidateQueries(['leaves'])
      toast.success('Leave request submitted!')
      reset(); setShowLeave(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Error submitting leave') }
  }

  return (
    <div>
      <PageHeader
        title={`Hi, ${user?.name?.split(' ')[0]} 👋`}
        subtitle="Your training schedule and account"
        actions={<button className="btn btn-primary" onClick={() => setShowLeave(true)}>+ Apply Leave</button>}
      />

      {/* Stats — NO revenue, only personal metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="stat-card">
          <div className="stat-label">Upcoming</div>
          <div className="stat-value text-amber-600">{upcoming.length}</div>
          <div className="stat-sub">Engagements</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value text-green-700">{completed.length}</div>
          <div className="stat-sub">All time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Payment</div>
          <div className="stat-value text-red-600">{formatCurrency(pendingPay)}</div>
          <div className="stat-sub">Awaiting release</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Earned</div>
          <div className="stat-value text-green-700">{formatCurrency(totalEarned)}</div>
          <div className="stat-sub">Paid so far</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* My Schedule */}
        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">📅 My Schedule</h2>
            <button onClick={() => navigate('/tms')} className="text-xs text-gray-400 hover:text-brand">All →</button>
          </div>
          {isLoading
            ? <div className="flex justify-center py-8"><Spinner /></div>
            : !upcoming.length
              ? <p className="text-sm text-gray-400 p-6 text-center">No upcoming engagements</p>
              : upcoming.slice(0,5).map(e => (
                <div key={e._id} className="flex gap-4 px-4 py-3 border-b border-gray-100 last:border-0 hover:bg-surface-2 cursor-pointer"
                  onClick={() => navigate(`/tms/${e._id}`)}>
                  <div className="text-center min-w-[40px]">
                    <div className="font-display font-bold text-xl leading-none">{new Date(e.startDate).getDate()}</div>
                    <div className="text-xs text-gray-400 uppercase">{new Date(e.startDate).toLocaleString('default',{month:'short'})}</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{e.courseName}</div>
                    <div className="text-xs text-gray-400">{e.client?.name} · {e.venue || e.trainingType}</div>
                    <Badge status={e.status} />
                  </div>
                </div>
              ))
          }
        </div>

        {/* Payment History */}
        <div className="card">
          <div className="p-4 border-b border-gray-200">
            <h2 className="section-title">💳 Payment Status</h2>
          </div>
          {!engagements?.length
            ? <p className="text-sm text-gray-400 p-6 text-center">No payments yet</p>
            : engagements.filter(e => e.status === 'completed').slice(0,5).map(e => (
              <div key={e._id} className="flex items-center justify-between px-4 py-3 border-b border-gray-100 last:border-0">
                <div>
                  <div className="text-sm font-medium">{e.courseName}</div>
                  <div className="text-xs text-gray-400">{e.client?.name} · {formatDate(e.endDate)}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-semibold text-sm">{formatCurrency(e.financials?.trainerFee)}</div>
                  <Badge status={e.financials?.trainerPayStatus} />
                </div>
              </div>
            ))
          }
        </div>

        {/* My Leave History */}
        <div className="card col-span-2">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">🗓️ My Leave Requests</h2>
            <button className="btn btn-outline btn-sm" onClick={() => setShowLeave(true)}>+ Apply Leave</button>
          </div>
          {!myLeaves?.length
            ? <p className="text-sm text-gray-400 p-6 text-center">No leave requests yet</p>
            : (
              <table className="w-full">
                <thead className="bg-surface-3">
                  <tr>
                    <th className="table-th">Type</th>
                    <th className="table-th">From</th>
                    <th className="table-th">To</th>
                    <th className="table-th">Days</th>
                    <th className="table-th">Reason</th>
                    <th className="table-th">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myLeaves.map(lv => (
                    <tr key={lv._id} className="border-b border-gray-100">
                      <td className="table-td capitalize">{lv.type}</td>
                      <td className="table-td text-xs">{formatDate(lv.fromDate)}</td>
                      <td className="table-td text-xs">{formatDate(lv.toDate)}</td>
                      <td className="table-td text-center font-mono">{lv.days}</td>
                      <td className="table-td text-xs text-gray-500 max-w-[180px] truncate">{lv.reason || '—'}</td>
                      <td className="table-td"><Badge status={lv.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          }
        </div>
      </div>

      {/* Apply Leave Modal */}
      <Modal open={showLeave} onClose={() => { setShowLeave(false); reset() }} title="Apply for Leave"
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShowLeave(false); reset() }}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit(onApplyLeave)}>Submit Request</button>
        </>}
      >
        <div className="space-y-4">
          <FormField label="Leave Type">
            <select className="select" {...register('type', { required: true })}>
              <option value="casual">Casual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="earned">Earned Leave</option>
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="From Date" error={errors.fromDate?.message}>
              <input type="date" className="input" {...register('fromDate', { required: 'Required' })} />
            </FormField>
            <FormField label="To Date" error={errors.toDate?.message}>
              <input type="date" className="input" {...register('toDate', { required: 'Required' })} />
            </FormField>
          </div>
          <FormField label="Reason">
            <textarea className="textarea" {...register('reason')} placeholder="Brief reason for leave..." />
          </FormField>
        </div>
      </Modal>
    </div>
  )
}
