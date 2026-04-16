import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { travelAPI, useUpdateTravelStatus } from '../../api/hooks'
import { PageHeader, Badge, SearchInput, formatDate, formatCurrency, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'
import { Plus } from 'lucide-react'

const STATUSES = ['all','pending','approved','rejected','reimbursed']

export default function TravelList() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [search, setSearch]   = useState('')
  const [status, setStatus]   = useState('all')
  const updateStatus = useUpdateTravelStatus()

  const params = status !== 'all' ? { status } : {}
  const { data: travels, isLoading } = travelAPI.useList(params)

  const filtered = travels?.filter(t =>
    t.employee?.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.purpose?.toLowerCase().includes(search.toLowerCase()) ||
    t.location?.toLowerCase().includes(search.toLowerCase())
  ) || []

  const canApprove = ['admin','hr','finance'].includes(user?.role)
  const canSubmit  = ['admin','hr','finance','bdm'].includes(user?.role)

  return (
    <div>
      <PageHeader title="Business Travel" subtitle="Track and manage travel expense claims"
        actions={<button className="btn btn-primary" onClick={() => navigate('/travel/new')}><Plus size={16}/>New Travel Log</button>}
      />

      <div className="card mb-4 p-4 flex gap-3 flex-wrap items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by person, purpose, location..." />
        <div className="flex gap-2 flex-wrap">
          {STATUSES.map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                ${status === s ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand'}`}>
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? <div className="flex justify-center py-16"><Spinner /></div> : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-3">
              <tr>
                <th className="table-th">Employee</th>
                <th className="table-th">Month</th>
                <th className="table-th">Purpose</th>
                <th className="table-th">Client</th>
                <th className="table-th">Location</th>
                <th className="table-th text-right">KMs</th>
                <th className="table-th text-right">Travel Cost</th>
                <th className="table-th text-right">Other Exp.</th>
                <th className="table-th text-right">Total</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!filtered.length ? (
                <tr><td colSpan={11} className="text-center py-10 text-gray-400">No travel logs found</td></tr>
              ) : filtered.map(t => (
                <tr key={t._id} className="table-tr">
                  <td className="table-td font-medium text-sm">{t.employee?.name}</td>
                  <td className="table-td font-mono text-xs text-gray-500">{t.month}</td>
                  <td className="table-td text-sm max-w-[150px] truncate">{t.purpose}</td>
                  <td className="table-td text-gray-500 text-xs">{t.client?.name || '—'}</td>
                  <td className="table-td text-gray-500 text-xs">{t.location || '—'}</td>
                  <td className="table-td text-right font-mono text-sm">{t.totalKm}</td>
                  <td className="table-td text-right font-mono text-sm">{formatCurrency(t.travelCost)}</td>
                  <td className="table-td text-right font-mono text-sm">{formatCurrency(t.otherExpenses)}</td>
                  <td className="table-td text-right font-mono font-semibold">{formatCurrency(t.totalCost)}</td>
                  <td className="table-td"><Badge status={t.status} /></td>
                  <td className="table-td" onClick={e => e.stopPropagation()}>
                    <div className="flex gap-1">
                      {canApprove && t.status === 'pending' && (
                        <>
                          <button className="btn btn-success btn-sm" onClick={() => updateStatus.mutate({ id: t._id, status: 'approved' })}>Approve</button>
                          <button className="btn btn-danger btn-sm" onClick={() => updateStatus.mutate({ id: t._id, status: 'rejected' })}>Reject</button>
                        </>
                      )}
                      {canApprove && t.status === 'approved' && (
                        <button className="btn btn-outline btn-sm" onClick={() => updateStatus.mutate({ id: t._id, status: 'reimbursed' })}>Reimburse</button>
                      )}
                      <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/travel/${t._id}/edit`)}>Edit</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
