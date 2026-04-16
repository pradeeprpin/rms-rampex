import React, { useState } from 'react'
import { usePayroll } from '../../api/hooks'
import { PageHeader, Spinner, formatCurrency, Badge } from '../../components/common'

export default function Payroll() {
  const now = new Date()
  const [month, setMonth] = useState(now.toISOString().slice(0, 7))
  const { data: records, isLoading } = usePayroll({ month })

  const changeMonth = delta => {
    const d = new Date(month + '-01')
    d.setMonth(d.getMonth() + delta)
    setMonth(d.toISOString().slice(0, 7))
  }

  const totals = records?.reduce((acc, r) => ({
    gross: acc.gross + (r.gross || 0),
    deductions: acc.deductions + (r.deductions || 0),
    net: acc.net + (r.net || 0),
    pfEmployer: acc.pfEmployer + (r.pfEmployee || 0) // use pfEmployee as proxy for employer contrib too
  }), { gross: 0, deductions: 0, net: 0, pfEmployer: 0 })

  const trainers = records?.filter(r => r.employeeType === 'full_time_trainer') || []
  const staff    = records?.filter(r => r.employeeType === 'staff') || []

  return (
    <div>
      <PageHeader
        title="Staff Payroll"
        subtitle="Fixed monthly salary — no day calculation"
        actions={
          <button className="btn btn-primary" onClick={() => alert('Payslip PDF generation — integrate with PDF service')}>
            Generate All Payslips
          </button>
        }
      />

      {/* Month selector */}
      <div className="card p-4 mb-5 flex items-center gap-4">
        <button className="btn btn-outline btn-sm" onClick={() => changeMonth(-1)}>‹ Prev</button>
        <div className="font-display font-bold text-xl">
          {new Date(month + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => changeMonth(1)}>Next ›</button>
        <span className="ml-auto text-xs font-mono text-gray-400">{month}</span>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        <div className="stat-card">
          <div className="stat-label">Total Gross</div>
          <div className="stat-value">{formatCurrency(totals?.gross)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Deductions</div>
          <div className="stat-value text-red-600">{formatCurrency(totals?.deductions)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Net Payout</div>
          <div className="stat-value text-green-700">{formatCurrency(totals?.net)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Employees</div>
          <div className="stat-value">{records?.length || 0}</div>
          <div className="stat-sub">{trainers.length} trainers · {staff.length} staff</div>
        </div>
      </div>

      {isLoading ? <div className="flex justify-center py-12"><Spinner /></div> : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-3">
              <tr>
                <th className="table-th">Employee</th>
                <th className="table-th">ID</th>
                <th className="table-th">Type</th>
                <th className="table-th text-right">Basic</th>
                <th className="table-th text-right">HRA</th>
                <th className="table-th text-right">Allowances</th>
                <th className="table-th text-right">Gross</th>
                <th className="table-th text-right">PF</th>
                <th className="table-th text-right">TDS</th>
                <th className="table-th text-right">Net Pay</th>
              </tr>
            </thead>
            <tbody>
              {!records?.length ? (
                <tr><td colSpan={10} className="text-center py-10 text-gray-400">No active employees found</td></tr>
              ) : records.map(r => (
                <tr key={r._id} className="border-b border-gray-100 hover:bg-surface-2">
                  <td className="table-td font-medium text-sm">{r.name}</td>
                  <td className="table-td font-mono text-xs text-gray-400">{r.employeeId}</td>
                  <td className="table-td">
                    <span className={`badge text-xs ${r.employeeType === 'full_time_trainer' ? 'badge-teal' : 'badge-blue'}`}>
                      {r.employeeType === 'full_time_trainer' ? 'Trainer' : 'Staff'}
                    </span>
                  </td>
                  <td className="table-td text-right font-mono text-sm">{(r.basic||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono text-sm">{(r.hra||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono text-sm">{(r.allowances||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono font-semibold">{(r.gross||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono text-sm text-red-600">{(r.pfEmployee||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono text-sm text-red-600">{(r.tds||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono font-bold text-green-700">{(r.net||0).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
            {records?.length > 0 && (
              <tfoot className="bg-surface-3 border-t-2 border-gray-300">
                <tr>
                  <td colSpan={6} className="table-td font-bold text-sm">TOTAL</td>
                  <td className="table-td text-right font-mono font-bold">{(totals?.gross||0).toLocaleString('en-IN')}</td>
                  <td colSpan={2} className="table-td text-right font-mono font-bold text-red-600">{(totals?.deductions||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono font-bold text-green-700">{(totals?.net||0).toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            )}
          </table>
          <div className="p-4 flex justify-end gap-3 border-t border-gray-200">
            <button className="btn btn-outline">Export CSV</button>
            <button className="btn btn-primary">
              Finalize & Process {formatCurrency(totals?.net)}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
