import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLeaves, useUpdateLeave, employeeAPI } from '../../api/hooks'
import api from '../../api/axios'
import { useQueryClient } from '@tanstack/react-query'
import { PageHeader, Badge, Modal, FormField, formatDate, Spinner } from '../../components/common'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LeaveManagement() {
  const [tab, setTab]       = useState('pending')
  const [showModal, setShow] = useState(false)
  const { data: leaves, isLoading } = useLeaves(tab !== 'all' ? { status: tab } : {})
  const { data: employees }         = employeeAPI.useList({ limit: 100 })
  const updateLeave = useUpdateLeave()
  const qc = useQueryClient()
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const onSubmit = async data => {
    try {
      const from = new Date(data.fromDate), to = new Date(data.toDate)
      const days = Math.ceil((to - from) / (1000*60*60*24)) + 1
      await api.post('/hr/leaves', { ...data, days })
      qc.invalidateQueries(['leaves'])
      toast.success('Leave applied!')
      reset(); setShow(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const tabs = ['pending','approved','rejected','all']

  return (
    <div>
      <PageHeader title="Leave Management" subtitle="Manage employee leave requests"
        actions={<button className="btn btn-primary" onClick={() => setShow(true)}><Plus size={16}/>Apply Leave</button>}
      />

      <div className="flex gap-0 border-b border-gray-200 mb-5">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-all capitalize
              ${tab === t ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-brand'}`}>
            {t} {t === 'pending' && leaves?.length ? `(${leaves.length})` : ''}
          </button>
        ))}
      </div>

      {isLoading ? <div className="flex justify-center py-12"><Spinner /></div> : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-3">
              <tr>
                <th className="table-th">Employee</th>
                <th className="table-th">Type</th>
                <th className="table-th">From</th>
                <th className="table-th">To</th>
                <th className="table-th">Days</th>
                <th className="table-th">Reason</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!leaves?.length ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">No {tab} leave requests</td></tr>
              ) : leaves.map(lv => (
                <tr key={lv._id} className="border-b border-gray-100 hover:bg-surface-2">
                  <td className="table-td font-medium">{lv.employee?.name}</td>
                  <td className="table-td"><span className="badge badge-blue capitalize">{lv.type}</span></td>
                  <td className="table-td text-xs text-gray-500">{formatDate(lv.fromDate)}</td>
                  <td className="table-td text-xs text-gray-500">{formatDate(lv.toDate)}</td>
                  <td className="table-td text-center font-mono font-semibold">{lv.days}</td>
                  <td className="table-td text-xs text-gray-500 max-w-[160px] truncate">{lv.reason || '—'}</td>
                  <td className="table-td"><Badge status={lv.status} /></td>
                  <td className="table-td">
                    {lv.status === 'pending' && (
                      <div className="flex gap-2">
                        <button className="btn btn-success btn-sm"
                          onClick={() => updateLeave.mutate({ id: lv._id, status: 'approved' })}>
                          Approve
                        </button>
                        <button className="btn btn-danger btn-sm"
                          onClick={() => updateLeave.mutate({ id: lv._id, status: 'rejected' })}>
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showModal} onClose={() => { setShow(false); reset() }} title="Apply for Leave"
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShow(false); reset() }}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit(onSubmit)}>Submit</button>
        </>}
      >
        <div className="space-y-4">
          <FormField label="Employee *" error={errors.employee?.message}>
            <select className="select" {...register('employee', { required: 'Required' })}>
              <option value="">Select employee...</option>
              {employees?.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
            </select>
          </FormField>
          <FormField label="Leave Type *">
            <select className="select" {...register('type', { required: 'Required' })}>
              <option value="casual">Casual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="earned">Earned Leave</option>
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="From Date *" error={errors.fromDate?.message}>
              <input type="date" className="input" {...register('fromDate', { required: 'Required' })} />
            </FormField>
            <FormField label="To Date *" error={errors.toDate?.message}>
              <input type="date" className="input" {...register('toDate', { required: 'Required' })} />
            </FormField>
          </div>
          <FormField label="Reason">
            <textarea className="textarea" {...register('reason')} placeholder="Reason for leave..." />
          </FormField>
        </div>
      </Modal>
    </div>
  )
}
