import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { invoiceAPI } from '../../api/hooks'
import { PageHeader, Badge, SearchInput, formatCurrency, formatDate, Spinner } from '../../components/common'
import { Plus } from 'lucide-react'

const STATUSES = ['all','draft','sent','partial','paid','overdue']

export default function InvoiceList() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const { data: invoices, isLoading } = invoiceAPI.useList(status !== 'all' ? { status } : {})

  const filtered = invoices?.filter(i =>
    i.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
    i.client?.name?.toLowerCase().includes(search.toLowerCase())
  ) || []

  return (
    <div>
      <PageHeader title="Invoices" subtitle="Manage all client invoices"
        actions={<button className="btn btn-primary" onClick={() => navigate('/finance/invoices/new')}><Plus size={16}/>New Invoice</button>}
      />

      <div className="card mb-4 p-4 flex gap-3 flex-wrap items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search invoice, client..." />
        <div className="flex gap-2">
          {STATUSES.map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                ${status === s ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand hover:text-brand'}`}>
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
                <th className="table-th">Invoice #</th>
                <th className="table-th">Client</th>
                <th className="table-th">Issue Date</th>
                <th className="table-th">Due Date</th>
                <th className="table-th">Amount</th>
                <th className="table-th">Paid</th>
                <th className="table-th">Status</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!filtered.length ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">No invoices found</td></tr>
              ) : filtered.map(inv => (
                <tr key={inv._id} className="table-tr">
                  <td className="table-td font-mono text-xs font-medium">{inv.invoiceNumber}</td>
                  <td className="table-td">{inv.client?.name}</td>
                  <td className="table-td text-xs text-gray-500">{formatDate(inv.issueDate)}</td>
                  <td className="table-td text-xs text-gray-500">{formatDate(inv.dueDate)}</td>
                  <td className="table-td font-mono font-semibold">{formatCurrency(inv.total)}</td>
                  <td className="table-td font-mono text-accent-green">{formatCurrency(inv.paidAmount)}</td>
                  <td className="table-td"><Badge status={inv.status} /></td>
                  <td className="table-td" onClick={e => e.stopPropagation()}>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/finance/invoices/${inv._id}/edit`)}>Edit</button>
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
