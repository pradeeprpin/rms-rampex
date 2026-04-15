import React, { useState } from 'react'
import { usePayroll } from '../../api/hooks'
import { PageHeader, Spinner, formatCurrency } from '../../components/common'

export default function Payroll() {
  const now = new Date()
  const [month, setMonth] = useState(now.toISOString().slice(0,7))
  const { data: records, isLoading } = usePayroll({ month })

  const totals = records?.reduce((acc, r) => ({
    gross: acc.gross + (r.gross || 0),
    deductions: acc.deductions + (r.deductions || 0),
    net: acc.net + (r.net || 0)
  }), { gross: 0, deductions: 0, net: 0 })

  const changeMonth = delta => {
    const d = new Date(month + '-01')
    d.setMonth(d.getMonth() + delta)
    setMonth(d.toISOString().slice(0,7))
  }

  return (
    <div>
      <PageHeader title="Payroll" subtitle="Monthly salary processing for permanent staff"
        actions={
          <button className="btn btn-primary" onClick={() => alert('Payslip generation would be handled via PDF service in production')}>
            Generate Payslips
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
        <div className="ml-auto text-sm text-gray-500 font-mono">{month}</div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        <div className="card p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Total Gross</div>
          <div className="font-display font-bold text-xl">{formatCurrency(totals?.gross)}</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Total Deductions</div>
          <div className="font-display font-bold text-xl text-accent-red">{formatCurrency(totals?.deductions)}</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Net Payout</div>
          <div className="font-display font-bold text-xl text-accent-green">{formatCurrency(totals?.net)}</div>
        </div>
      </div>

      {isLoading ? <div className="flex justify-center py-12"><Spinner /></div> : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-3">
              <tr>
                <th className="table-th">Employee</th>
                <th className="table-th">ID</th>
                <th className="table-th">Designation</th>
                <th className="table-th text-right">Basic (₹)</th>
                <th className="table-th text-right">Allowances (₹)</th>
                <th className="table-th text-right">Gross (₹)</th>
                <th className="table-th text-right">Deductions (₹)</th>
                <th className="table-th text-right">Net Pay (₹)</th>
              </tr>
            </thead>
            <tbody>
              {!records?.length ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">No permanent staff found</td></tr>
              ) : records.map(r => (
                <tr key={r._id} className="border-b border-gray-100 hover:bg-surface-2">
                  <td className="table-td font-medium">{r.name}</td>
                  <td className="table-td font-mono text-xs text-gray-400">{r.employeeId}</td>
                  <td className="table-td text-gray-500 text-sm">{r.role}</td>
                  <td className="table-td text-right font-mono text-sm">{(r.salary?.basic||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono text-sm">{(r.salary?.allowances||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono font-semibold">{(r.gross||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono text-accent-red text-sm">{(r.deductions||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono font-bold text-accent-green">{(r.net||0).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
            {records?.length > 0 && (
              <tfoot className="bg-surface-3 border-t-2 border-gray-200">
                <tr>
                  <td colSpan={5} className="table-td font-bold">TOTAL</td>
                  <td className="table-td text-right font-mono font-bold">{(totals?.gross||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono font-bold text-accent-red">{(totals?.deductions||0).toLocaleString('en-IN')}</td>
                  <td className="table-td text-right font-mono font-bold text-accent-green">{(totals?.net||0).toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            )}
          </table>
          <div className="p-4 flex justify-end border-t border-gray-200">
            <button className="btn btn-primary" onClick={() => alert('In production: process payroll and send payslips via email')}>
              Finalize & Process {formatCurrency(totals?.net)}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
