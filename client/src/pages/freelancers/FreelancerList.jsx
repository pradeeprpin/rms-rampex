import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { freelancerAPI } from '../../api/hooks'
import { PageHeader, SearchInput, Avatar, Spinner, formatCurrency, Badge } from '../../components/common'
import { Plus } from 'lucide-react'

export default function FreelancerList() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const params = statusFilter !== 'all' ? { status: statusFilter } : {}
  const { data: freelancers, isLoading } = freelancerAPI.useList(params)

  const filtered = freelancers?.filter(f =>
    f.name?.toLowerCase().includes(search.toLowerCase()) ||
    f.freelancerId?.toLowerCase().includes(search.toLowerCase()) ||
    f.skills?.some(s => s.toLowerCase().includes(search.toLowerCase())) ||
    f.expertise?.toLowerCase().includes(search.toLowerCase())
  ) || []

  return (
    <div>
      <PageHeader
        title="Freelancer Management"
        subtitle="Freelance trainers — per-engagement basis"
        actions={
          <button className="btn btn-primary" onClick={() => navigate('/freelancers/new')}>
            <Plus size={16}/> Add Freelancer
          </button>
        }
      />

      <div className="card mb-4 p-4 flex gap-3 flex-wrap items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name, skill, expertise…" />
        <div className="flex gap-2">
          {['all','active','inactive'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all capitalize
                ${statusFilter === s ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand'}`}>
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
                <th className="table-th">Freelancer</th>
                <th className="table-th">ID</th>
                <th className="table-th">Expertise</th>
                <th className="table-th">Skills</th>
                <th className="table-th">Day Rate</th>
                <th className="table-th">Phone</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!filtered.length ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">
                  No freelancers found.{' '}
                  <button className="text-brand underline" onClick={() => navigate('/freelancers/new')}>Add one →</button>
                </td></tr>
              ) : filtered.map((f, i) => (
                <tr key={f._id} className="table-tr" onClick={() => navigate(`/freelancers/${f._id}`)}>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <Avatar name={f.name} size={8} colorIndex={i + 3} />
                      <div>
                        <div className="font-medium text-sm">{f.name}</div>
                        <div className="text-xs text-gray-400">{f.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="table-td font-mono text-xs text-gray-500">{f.freelancerId}</td>
                  <td className="table-td text-sm text-gray-600 max-w-[160px] truncate">{f.expertise || '—'}</td>
                  <td className="table-td">
                    <div className="flex gap-1 flex-wrap max-w-[200px]">
                      {f.skills?.slice(0, 3).map(s => (
                        <span key={s} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs font-mono">{s}</span>
                      ))}
                      {f.skills?.length > 3 && <span className="text-xs text-gray-400">+{f.skills.length - 3}</span>}
                    </div>
                  </td>
                  <td className="table-td font-mono text-sm">
                    {f.defaultDayRate ? `₹${f.defaultDayRate.toLocaleString('en-IN')}/day` : '—'}
                  </td>
                  <td className="table-td text-xs text-gray-500">{f.phone}</td>
                  <td className="table-td"><Badge status={f.status} /></td>
                  <td className="table-td" onClick={e => e.stopPropagation()}>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/freelancers/${f._id}/edit`)}>Edit</button>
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
