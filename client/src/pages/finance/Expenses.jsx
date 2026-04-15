import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { expenseAPI } from '../../api/hooks'
import { PageHeader, Badge, Modal, FormField, formatCurrency, formatDate, Spinner, SearchInput } from '../../components/common'
import { Plus, Trash2 } from 'lucide-react'

const CATEGORIES = ['all','office','travel','software','marketing','training','other']

export default function Expenses() {
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch]       = useState('')
  const [cat, setCat]             = useState('all')
  const { data: expenses, isLoading } = expenseAPI.useList()
  const create = expenseAPI.useCreate()
  const del    = expenseAPI.useDelete()
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const filtered = expenses?.filter(e =>
    (cat === 'all' || e.category === cat) &&
    (e.description?.toLowerCase().includes(search.toLowerCase()))
  ) || []

  const total = filtered.reduce((s, e) => s + (e.amount || 0), 0)

  const onSubmit = async data => {
    await create.mutateAsync({ ...data, amount: Number(data.amount) })
    reset(); setShowModal(false)
  }

  return (
    <div>
      <PageHeader title="Expenses" subtitle="Company-wide operational expenses"
        actions={<button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16}/>Log Expense</button>}
      />

      <div className="card mb-4 p-4 flex gap-3 flex-wrap items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search expenses..." />
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                ${cat === c ? 'bg-brand text-white border-brand' : 'border-gray-200 text-gray-500 hover:border-brand'}`}>
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>
        <div className="ml-auto text-sm font-semibold">
          Total: <span className="text-accent-red font-mono">{formatCurrency(total)}</span>
        </div>
      </div>

      {isLoading ? <div className="flex justify-center py-16"><Spinner /></div> : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-3">
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">Description</th>
                <th className="table-th">Category</th>
                <th className="table-th">Amount</th>
                <th className="table-th">Logged By</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!filtered.length ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">No expenses found</td></tr>
              ) : filtered.map(exp => (
                <tr key={exp._id} className="table-tr">
                  <td className="table-td text-xs text-gray-500">{formatDate(exp.date)}</td>
                  <td className="table-td font-medium">{exp.description}</td>
                  <td className="table-td"><span className="badge badge-gray capitalize">{exp.category}</span></td>
                  <td className="table-td font-mono font-semibold text-accent-red">{formatCurrency(exp.amount)}</td>
                  <td className="table-td text-gray-500">{exp.paidBy?.name || '—'}</td>
                  <td className="table-td" onClick={e => e.stopPropagation()}>
                    <button className="btn btn-ghost btn-sm text-red-400" onClick={() => del.mutate(exp._id)}><Trash2 size={13}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showModal} onClose={() => { setShowModal(false); reset() }} title="Log Expense"
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShowModal(false); reset() }}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit(onSubmit)} disabled={create.isPending}>
            {create.isPending ? 'Saving...' : 'Log Expense'}
          </button>
        </>}
      >
        <div className="space-y-4">
          <FormField label="Description *" error={errors.description?.message}>
            <input className="input" {...register('description', { required: 'Required' })} placeholder="e.g. Office supplies" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Category *">
              <select className="select" {...register('category', { required: 'Required' })}>
                {CATEGORIES.filter(c => c !== 'all').map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </FormField>
            <FormField label="Amount (₹) *" error={errors.amount?.message}>
              <input type="number" className="input" {...register('amount', { required: 'Required', min: 1 })} placeholder="0" />
            </FormField>
          </div>
          <FormField label="Date">
            <input type="date" className="input" {...register('date')} />
          </FormField>
          <FormField label="Notes">
            <textarea className="textarea" {...register('notes')} placeholder="Optional notes..." />
          </FormField>
        </div>
      </Modal>
    </div>
  )
}
