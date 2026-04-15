import React, { useState } from 'react'
import { employeeAPI, useSkills } from '../../api/hooks'
import { PageHeader, Spinner, SearchInput } from '../../components/common'

export default function SkillMatrix() {
  const [search, setSearch] = useState('')
  const { data: employees, isLoading } = employeeAPI.useList({ limit: 100 })
  const { data: allSkills } = useSkills()

  const skills = allSkills?.filter(s => s?.toLowerCase().includes(search.toLowerCase())) || []
  const trainers = employees?.filter(e => e.skills?.length > 0) || []

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>

  return (
    <div>
      <PageHeader title="Skill Matrix" subtitle="Find the right trainer for any engagement" />

      <div className="card mb-4 p-4 flex gap-3 items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Filter by skill..." />
        <span className="text-xs text-gray-400">{trainers.length} trainers · {skills.length} skills</span>
      </div>

      <div className="card overflow-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 bg-surface-3 table-th min-w-[160px]">Trainer</th>
              {skills.map(s => (
                <th key={s} className="table-th text-center min-w-[80px] whitespace-nowrap">{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trainers.map((emp, i) => (
              <tr key={emp._id} className="border-b border-gray-100 hover:bg-surface-2">
                <td className="sticky left-0 bg-white table-td font-medium border-r border-gray-200">
                  <div className="text-sm">{emp.name}</div>
                  <div className="text-xs text-gray-400 font-mono">{emp.employeeId}</div>
                </td>
                {skills.map(skill => {
                  const has = emp.skills?.some(s => s.toLowerCase() === skill.toLowerCase())
                  return (
                    <td key={skill} className="table-td text-center">
                      {has
                        ? <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-accent-green-light text-accent-green text-sm">✓</span>
                        : <span className="inline-flex items-center justify-center w-7 h-7 rounded-full text-gray-200 text-lg">–</span>
                      }
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
