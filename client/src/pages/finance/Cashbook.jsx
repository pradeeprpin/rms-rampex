import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAccounts, useAccountTxns, useAddTransaction } from '../../api/hooks'
import { PageHeader, Modal, FormField, formatCurrency, formatDate, Spinner } from '../../components/common'
import { Plus } from 'lucide-react'

export default function Cashbook() {
  const [selectedAccount, setSelectedAccount] = useState(null)
  const [showModal, setShowModal]   = useState(false)
  const [dateFrom, setDateFrom]     = useState('')
  const [dateTo, setDateTo]         = useState('')
  const { data: accounts, isLoading: accLoading } = useAccounts()
  const { data: ledger, isLoading: txnLoading }   = useAccountTxns(selectedAccount, { from: dateFrom, to: dateTo })
  const addTxn = useAddTransaction()
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({ defaultValues: { credit: 0, debit: 0 } })

  const onSubmit = async data => {
    await addTxn.mutateAsync({ accountId: selectedAccount, data: { ...data, credit: Number(data.credit || 0), debit: Number(data.debit || 0) } })
    reset({ credit: 0, debit: 0 }); setShowModal(false)
  }

  return (
    <div>
      <PageHeader title="Cash & Bank Cashbook" subtitle="Real-time ledger for all accounts" />

      {/* Accounts Strip */}
      {accLoading ? <div className="flex justify-center py-8"><Spinner /></div> : (
        <div className="grid grid-cols-3 gap-4 mb-6">
          {accounts?.map(acc => (
            <button key={acc._id}
              onClick={() => setSelectedAccount(acc._id === selectedAccount ? null : acc._id)}
              className={`card p-4 text-left transition-all hover:border-brand ${selectedAccount === acc._id ? 'border-brand ring-2 ring-brand/10' : ''}`}>
              <div className="text-xs text-gray-400 font-mono mb-1">{acc.type.toUpperCase()}</div>
              <div className="font-medium text-sm mb-1">{acc.name}</div>
              <div className={`font-display font-bold text-xl ${acc.currentBalance >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                {formatCurrency(acc.currentBalance)}
              </div>
              {acc.accountNo && <div className="text-xs text-gray-400 font-mono mt-1">A/C: {acc.accountNo}</div>}
            </button>
          ))}
        </div>
      )}

      {selectedAccount && (
        <>
          <div className="card mb-4 p-4 flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium">Filter by date:</span>
            <div className="flex items-center gap-2">
              <input type="date" className="input w-36 py-1.5 text-xs" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
              <span className="text-gray-400 text-sm">to</span>
              <input type="date" className="input w-36 py-1.5 text-xs" value={dateTo} onChange={e => setDateTo(e.target.value)} />
              <button className="btn btn-outline btn-sm" onClick={() => { setDateFrom(''); setDateTo('') }}>Clear</button>
            </div>
            <button className="btn btn-primary btn-sm ml-auto" onClick={() => setShowModal(true)}>
              <Plus size={14}/> Add Transaction
            </button>
          </div>

          {txnLoading ? <div className="flex justify-center py-10"><Spinner /></div> : (
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-surface-3">
                <span className="font-semibold text-sm">{ledger?.account?.name}</span>
                <span className="font-mono font-bold text-accent-green">{formatCurrency(ledger?.account?.currentBalance)}</span>
              </div>
              <table className="w-full">
                <thead className="bg-surface-3 border-b border-gray-200">
                  <tr>
                    <th className="table-th">Date</th>
                    <th className="table-th">Description</th>
                    <th className="table-th text-right">Credit (₹)</th>
                    <th className="table-th text-right">Debit (₹)</th>
                    <th className="table-th text-right">Balance (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {!ledger?.transactions?.length ? (
                    <tr><td colSpan={5} className="text-center py-10 text-gray-400">No transactions yet</td></tr>
                  ) : ledger.transactions.map((t, i) => (
                    <tr key={i} className="border-b border-gray-100 hover:bg-surface-2">
                      <td className="table-td text-xs text-gray-500">{formatDate(t.date)}</td>
                      <td className="table-td text-sm">{t.description}</td>
                      <td className="table-td text-right font-mono text-sm text-accent-green">
                        {t.credit > 0 ? formatCurrency(t.credit) : '—'}
                      </td>
                      <td className="table-td text-right font-mono text-sm text-accent-red">
                        {t.debit > 0 ? formatCurrency(t.debit) : '—'}
                      </td>
                      <td className="table-td text-right font-mono font-semibold text-sm">
                        {formatCurrency(t.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {!selectedAccount && !accLoading && (
        <div className="card p-12 text-center text-gray-400">
          <div className="text-4xl mb-3">🏦</div>
          <p>Select an account above to view its ledger</p>
        </div>
      )}

      <Modal open={showModal} onClose={() => { setShowModal(false); reset() }} title="Add Transaction"
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShowModal(false); reset() }}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit(onSubmit)} disabled={addTxn.isPending}>
            {addTxn.isPending ? 'Adding...' : 'Add Transaction'}
          </button>
        </>}
      >
        <div className="space-y-4">
          <FormField label="Description *" error={errors.description?.message}>
            <input className="input" {...register('description', { required: 'Required' })} placeholder="e.g. Received from IIT Madras" />
          </FormField>
          <FormField label="Date">
            <input type="date" className="input" {...register('date')} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Credit / Inflow (₹)">
              <input type="number" className="input" {...register('credit')} min="0" placeholder="0" />
            </FormField>
            <FormField label="Debit / Outflow (₹)">
              <input type="number" className="input" {...register('debit')} min="0" placeholder="0" />
            </FormField>
          </div>
          <p className="text-xs text-gray-400">Enter either Credit OR Debit — not both.</p>
        </div>
      </Modal>
    </div>
  )
}
