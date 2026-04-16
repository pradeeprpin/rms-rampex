import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clientAPI } from '../../api/hooks'
import { PageHeader, Badge, SearchInput, formatDate, Spinner, Avatar } from '../../components/common'
import { useAuth } from '../../context/AuthContext'
import { Plus } from 'lucide-react'

const TYPES   = ['all','college','corporate','government','other']
const STAGES  = ['all','inquiry','proposal_sent','negotiation','won','lost']

export default function ClientList() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [type,   setType]   = useState('all')
  const [stage,  setStage]  = useState('all')

  const params = {}
  if (type  !== 'all') params.type  = type
  if (stage !== 'all') params.stage = stage
  if (search) params.search = search

  const { data: clients, isLoading } = clientAPI.useList(params)

  return (
    <div>
      <PageHeader title="Client Management" subtitle="All colleges, corporates and leads"
        actions={
          ['admin','bdm','hr'].includes(user?.role) &&
          <button className="btn btn-primary" onClick={() => navigate('/crm/new')}><Plus size={16}/>Add Client</button>

        }
      />

      <div className="card mb-4 p-4 space-y-3">
        <div className="flex gap-3 flex-wrap items-center">
          <SearchInput value={search} onChange={setSearch} placeholder="Search clients..." />
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/crm/pipeline')}>🔀 Pipeline View</button>
        </div>
        <div className="flex gap-2 flex-wrap">
          {TYPES.map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all
                ${type === t ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand'}`}>
              {t === 'all' ? 'All Types' : t}
            </button>
          ))}
          <span className="text-gray-300 text-xs self-center">|</span>
          {STAGES.map(s => (
            <button key={s} onClick={() => setStage(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all
                ${stage === s ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand'}`}>
              {s === 'all' ? 'All Stages' : s.replace(/_/g,' ')}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? <div className="flex justify-center py-16"><Spinner /></div> : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-3">
              <tr>
                <th className="table-th">Client</th>
                <th className="table-th">Type</th>
                <th className="table-th">Primary Contact</th>
                <th className="table-th">City</th>
                <th className="table-th">Pipeline Stage</th>
                <th className="table-th">Assigned BDM</th>
                <th className="table-th">Added</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!clients?.length ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">No clients found</td></tr>
              ) : clients.map((c, i) => {
                const primary = c.contacts?.find(ct => ct.isPrimary) || c.contacts?.[0]
                return (
                  <tr key={c._id} className="table-tr" onClick={() => navigate(`/crm/${c._id}`)}>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <Avatar name={c.name} size={8} colorIndex={i} />
                        <div className="font-medium text-sm">{c.name}</div>
                      </div>
                    </td>
                    <td className="table-td"><span className="badge badge-gray capitalize">{c.type}</span></td>
                    <td className="table-td">
                      {primary ? (
                        <div>
                          <div className="text-xs font-medium">{primary.name}</div>
                          <div className="text-xs text-gray-400">{primary.phone}</div>
                        </div>
                      ) : '—'}
                    </td>
                    <td className="table-td text-gray-500 text-xs">{c.address?.city || '—'}</td>
                    <td className="table-td"><Badge status={c.pipelineStage} /></td>
                    <td className="table-td text-gray-500 text-xs">{c.assignedBDM?.name || '—'}</td>
                    <td className="table-td text-xs text-gray-400">{formatDate(c.createdAt)}</td>
                    <td className="table-td" onClick={e => e.stopPropagation()}>
                      {['admin','bdm','hr'].includes(user?.role) &&
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/crm/${c._id}/edit`)}>Edit</button>}
                      {user?.role === 'finance' && <span className="text-xs text-gray-400">View only</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
