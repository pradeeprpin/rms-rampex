import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { employeeAPI } from '../../api/hooks'
import { PageHeader, Badge, SearchInput, Avatar, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'
import { Plus } from 'lucide-react'

export default function EmployeeList() {
  const navigate = useNavigate()
  const { user } = useAuth()
  // Trainers go straight to their own profile
  React.useEffect(() => {
    if (user?.role === 'trainer' && user?.employeeRef) {
      navigate(`/hr/${user.employeeRef}`, { replace: true })
    }
  }, [user])
  const [search, setSearch] = useState('')
  const [type,   setType]   = useState('all')
  const [status, setStatus] = useState('all')

  const params = {}
  if (type   !== 'all') params.type   = type
  if (status !== 'all') params.status = status

  const { data: employees, isLoading } = employeeAPI.useList(params)

  const filtered = employees?.filter(e =>
    e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.employeeId?.toLowerCase().includes(search.toLowerCase()) ||
    e.skills?.some(s => s.toLowerCase().includes(search.toLowerCase()))
  ) || []

  return (
    <div>
      <PageHeader title="HR — Employee Directory" subtitle="Permanent staff and freelance trainers"
        actions={
          ['admin','hr'].includes(user?.role) &&
          <button className="btn btn-primary" onClick={() => navigate('/hr/new')}><Plus size={16}/>Add Employee</button>
        }
      />

      <div className="card mb-4 p-4 space-y-3">
        <div className="flex gap-3 flex-wrap items-center">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name, skill, ID..." />
          <div className="flex gap-2">
            <button onClick={() => navigate('/hr/skills')} className="btn btn-outline btn-sm">🎯 Skill Matrix</button>
            {['admin','hr'].includes(user?.role) && (
              <>
                <button onClick={() => navigate('/hr/leaves')} className="btn btn-outline btn-sm">🗓 Leaves</button>
                <button onClick={() => navigate('/hr/payroll')} className="btn btn-outline btn-sm">💰 Payroll</button>
              </>
            )}
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all','permanent','freelance'].map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all
                ${type === t ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand'}`}>
              {t === 'all' ? 'All' : t}
            </button>
          ))}
          <span className="text-gray-300 text-xs self-center">|</span>
          {['all','active','inactive','on_leave'].map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all
                ${status === s ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand'}`}>
              {s === 'all' ? 'All Status' : s.replace('_',' ')}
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
                <th className="table-th">ID</th>
                <th className="table-th">Role</th>
                <th className="table-th">Type</th>
                <th className="table-th">Skills</th>
                <th className="table-th">Phone</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!filtered.length ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">No employees found</td></tr>
              ) : filtered.map((emp, i) => (
                <tr key={emp._id} className="table-tr" onClick={() => navigate(`/hr/${emp._id}`)}>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <Avatar name={emp.name} size={8} colorIndex={i} />
                      <span className="font-medium text-sm">{emp.name}</span>
                    </div>
                  </td>
                  <td className="table-td font-mono text-xs text-gray-500">{emp.employeeId}</td>
                  <td className="table-td text-gray-600 text-sm">{emp.role}</td>
                  <td className="table-td"><Badge status={emp.type} /></td>
                  <td className="table-td">
                    <div className="flex gap-1 flex-wrap max-w-[200px]">
                      {emp.skills?.slice(0,3).map(s => (
                        <span key={s} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs font-mono">{s}</span>
                      ))}
                      {emp.skills?.length > 3 && <span className="text-xs text-gray-400">+{emp.skills.length-3}</span>}
                    </div>
                  </td>
                  <td className="table-td text-gray-500 text-xs">{emp.phone}</td>
                  <td className="table-td"><Badge status={emp.status} /></td>
                  <td className="table-td" onClick={e => e.stopPropagation()}>
                    {['admin','hr'].includes(user?.role) &&
                      <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/hr/${emp._id}/edit`)}>Edit</button>}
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
