import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { employeeAPI } from '../../api/hooks'
import { PageHeader, Badge, SearchInput, Avatar, Spinner, formatCurrency } from '../../components/common'
import { Plus } from 'lucide-react'

const TYPE_LABELS = { full_time_trainer: 'Full-Time Trainer', staff: 'Staff' }

export default function EmployeeList() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  const params = typeFilter !== 'all' ? { type: typeFilter } : {}
  const { data: employees, isLoading } = employeeAPI.useList(params)

  const filtered = employees?.filter(e =>
    e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.employeeId?.toLowerCase().includes(search.toLowerCase()) ||
    e.designation?.toLowerCase().includes(search.toLowerCase()) ||
    e.skills?.some(s => s.toLowerCase().includes(search.toLowerCase()))
  ) || []

  return (
    <div>
      <PageHeader
        title="Employee Management"
        subtitle="Full-time staff and full-time trainers"
        actions={
          <button className="btn btn-primary" onClick={() => navigate('/employees/new')}>
            <Plus size={16}/> Add Employee
          </button>
        }
      />

      <div className="card mb-4 p-4 space-y-3">
        <div className="flex gap-3 flex-wrap items-center">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name, designation, skill…" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {[['all','All'],['full_time_trainer','Full-Time Trainers'],['staff','Staff']].map(([val, label]) => (
            <button key={val} onClick={() => setTypeFilter(val)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all
                ${typeFilter === val ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand'}`}>
              {label}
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
                <th className="table-th">Designation</th>
                <th className="table-th">Department</th>
                <th className="table-th">Type</th>
                <th className="table-th">Skills</th>
                <th className="table-th">Net Salary</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!filtered.length ? (
                <tr><td colSpan={9} className="text-center py-10 text-gray-400">
                  No employees found.{' '}
                  <button className="text-brand underline" onClick={() => navigate('/employees/new')}>Add one →</button>
                </td></tr>
              ) : filtered.map((emp, i) => (
                <tr key={emp._id} className="table-tr" onClick={() => navigate(`/employees/${emp._id}`)}>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <Avatar name={emp.name} size={8} colorIndex={i} />
                      <span className="font-medium text-sm">{emp.name}</span>
                    </div>
                  </td>
                  <td className="table-td font-mono text-xs text-gray-500">{emp.employeeId}</td>
                  <td className="table-td text-sm">{emp.designation || '—'}</td>
                  <td className="table-td text-sm text-gray-500">{emp.department || '—'}</td>
                  <td className="table-td">
                    <span className={`badge ${emp.employeeType === 'full_time_trainer' ? 'badge-teal' : 'badge-blue'}`}>
                      {TYPE_LABELS[emp.employeeType]}
                    </span>
                  </td>
                  <td className="table-td">
                    <div className="flex gap-1 flex-wrap max-w-[200px]">
                      {emp.skills?.slice(0,2).map(s => (
                        <span key={s} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs font-mono">{s}</span>
                      ))}
                      {emp.skills?.length > 2 && <span className="text-xs text-gray-400">+{emp.skills.length - 2}</span>}
                    </div>
                  </td>
                  <td className="table-td font-mono text-sm font-semibold text-green-700">
                    {formatCurrency(emp.netSalary)}
                  </td>
                  <td className="table-td"><Badge status={emp.status} /></td>
                  <td className="table-td" onClick={e => e.stopPropagation()}>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/employees/${emp._id}/edit`)}>Edit</button>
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
