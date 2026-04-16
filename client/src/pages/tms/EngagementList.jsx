import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { tmsAPI } from '../../api/hooks'
import { PageHeader, Badge, SearchInput, formatCurrency, formatDate, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'
import { Plus } from 'lucide-react'

const STATUSES = ['all','planned','confirmed','in_progress','completed','invoiced','closed']

export default function EngagementList() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const isTrainer = user?.role === 'trainer'

  const { data: engagements, isLoading } = tmsAPI.useList(statusFilter !== 'all' ? { status: statusFilter } : {})

  const filtered = engagements?.filter(e =>
    e.courseName?.toLowerCase().includes(search.toLowerCase()) ||
    e.client?.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.engagementId?.toLowerCase().includes(search.toLowerCase())
  ) || []

  return (
    <div>
      <PageHeader title="Training Engagements" subtitle="All training programs managed by RAMPeX"
        actions={
          ['admin','hr'].includes(user?.role) &&
          <button className="btn btn-primary" onClick={() => navigate('/tms/new')}>
            <Plus size={16}/> New Engagement
          </button>
        }
      />

      <div className="card mb-4">
        <div className="flex items-center gap-3 p-4 flex-wrap">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by course, client, ID..." />
          <div className="flex gap-2 flex-wrap">
            {STATUSES.map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border
                  ${statusFilter === s ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand hover:text-brand'}`}>
                {s === 'all' ? 'All' : s.replace(/_/g,' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : !filtered.length ? (
        <div className="card p-12 text-center">
          <div className="text-4xl mb-3">📚</div>
          <p className="text-gray-500">No engagements found</p>
          {['admin','hr'].includes(user?.role) &&
            <button className="btn btn-primary mt-4" onClick={() => navigate('/tms/new')}>Create First Engagement</button>}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-3">
                <tr>
                  <th className="table-th">ID</th>
                  <th className="table-th">Course</th>
                  <th className="table-th">Client</th>
                  <th className="table-th">Type</th>
                  <th className="table-th">Dates</th>
                  <th className="table-th">Participants</th>
                  <th className="table-th">Status</th>
                  {!isTrainer && <th className="table-th">Billed</th>}
                  {!isTrainer && <th className="table-th">Net Profit</th>}
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(e => (
                  <tr key={e._id} className="table-tr" onClick={() => navigate(`/tms/${e._id}`)}>
                    <td className="table-td font-mono text-xs text-gray-500">{e.engagementId}</td>
                    <td className="table-td font-medium max-w-[180px] truncate">{e.courseName}</td>
                    <td className="table-td text-gray-600">{e.client?.name || '—'}</td>
                    <td className="table-td"><Badge status={e.trainingType} /></td>
                    <td className="table-td text-xs text-gray-500 whitespace-nowrap">
                      {formatDate(e.startDate)} – {formatDate(e.endDate)}
                    </td>
                    <td className="table-td text-center">{e.participants || '—'}</td>
                    <td className="table-td"><Badge status={e.status} /></td>
                    {!isTrainer && <td className="table-td font-mono text-sm">{formatCurrency(e.financials?.billedAmount)}</td>}
                    {!isTrainer && (
                      <td className="table-td font-mono text-sm">
                        <span className={e.netProfit >= 0 ? 'text-accent-green' : 'text-accent-red'}>
                          {formatCurrency(e.netProfit)}
                        </span>
                      </td>
                    )}
                    <td className="table-td" onClick={ev => ev.stopPropagation()}>
                      {['admin','hr'].includes(user?.role) &&
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/tms/${e._id}/edit`)}>Edit</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
