import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, useFieldArray } from 'react-hook-form'
import { invoiceAPI, clientAPI, tmsAPI } from '../../api/hooks'
import { PageHeader, FormField, formatCurrency } from '../../components/common'
import { Plus, Trash2 } from 'lucide-react'

export default function InvoiceForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: { items: [{ description: '', quantity: 1, rate: 0, amount: 0 }], gst: 18, status: 'draft' }
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const { data: clients } = clientAPI.useList({ limit: 100 })
  const { data: engagements } = tmsAPI.useList({ limit: 100 })
  const { data: existing } = invoiceAPI.useOne(id)
  const create = invoiceAPI.useCreate()
  const update = invoiceAPI.useUpdate()

  const items = watch('items')
  const gst   = watch('gst') || 18
  const subtotal  = items?.reduce((s, i) => s + (Number(i.quantity || 0) * Number(i.rate || 0)), 0) || 0
  const gstAmount = subtotal * gst / 100
  const total     = subtotal + gstAmount

  useEffect(() => {
    items?.forEach((item, i) => setValue(`items.${i}.amount`, Number(item.quantity || 0) * Number(item.rate || 0)))
  }, [JSON.stringify(items)])

  useEffect(() => { if (existing) reset({ ...existing, client: existing.client?._id, engagement: existing.engagement?._id, issueDate: existing.issueDate?.slice(0,10), dueDate: existing.dueDate?.slice(0,10) }) }, [existing])

  const onSubmit = async data => {
    const payload = { ...data, subtotal, gstAmount, total }
    if (isEdit) await update.mutateAsync({ id, data: payload })
    else        await create.mutateAsync(payload)
    navigate('/finance/invoices')
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title={isEdit ? 'Edit Invoice' : 'New Invoice'}
        actions={<button className="btn btn-outline" onClick={() => navigate('/finance/invoices')}>← Back</button>}
      />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card p-5">
          <h3 className="section-title mb-4">Invoice Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Client *" error={errors.client?.message}>
              <select className="select" {...register('client', { required: 'Required' })}>
                <option value="">Select client...</option>
                {clients?.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Linked Engagement">
              <select className="select" {...register('engagement')}>
                <option value="">None</option>
                {engagements?.map(e => <option key={e._id} value={e._id}>{e.engagementId} – {e.courseName}</option>)}
              </select>
            </FormField>
            <FormField label="Issue Date">
              <input type="date" className="input" {...register('issueDate')} />
            </FormField>
            <FormField label="Due Date">
              <input type="date" className="input" {...register('dueDate')} />
            </FormField>
            <FormField label="Status">
              <select className="select" {...register('status')}>
                {['draft','sent','partial','paid','overdue'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
            <FormField label="Paid Amount (₹)">
              <input type="number" className="input" {...register('paidAmount')} placeholder="0" />
            </FormField>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Line Items</h3>
          <table className="w-full mb-4">
            <thead>
              <tr className="text-xs text-gray-500 font-mono uppercase tracking-wide border-b border-gray-200">
                <th className="text-left pb-2 pr-2">Description</th>
                <th className="text-right pb-2 px-2 w-20">Qty</th>
                <th className="text-right pb-2 px-2 w-28">Rate (₹)</th>
                <th className="text-right pb-2 px-2 w-28">Amount (₹)</th>
                <th className="w-8"/>
              </tr>
            </thead>
            <tbody>
              {fields.map((field, i) => (
                <tr key={field.id} className="border-b border-gray-100">
                  <td className="py-2 pr-2">
                    <input className="input text-xs" {...register(`items.${i}.description`)} placeholder="Description..." />
                  </td>
                  <td className="py-2 px-2">
                    <input type="number" className="input text-xs text-right" {...register(`items.${i}.quantity`)} min="1" />
                  </td>
                  <td className="py-2 px-2">
                    <input type="number" className="input text-xs text-right" {...register(`items.${i}.rate`)} />
                  </td>
                  <td className="py-2 px-2 text-right font-mono text-sm font-medium">
                    {formatCurrency(Number(items?.[i]?.quantity||0) * Number(items?.[i]?.rate||0))}
                  </td>
                  <td className="py-2 pl-2">
                    {fields.length > 1 && <button type="button" onClick={() => remove(i)} className="text-gray-300 hover:text-accent-red"><Trash2 size={14}/></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => append({ description: '', quantity: 1, rate: 0, amount: 0 })}>
            <Plus size={13}/> Add Line Item
          </button>

          <div className="mt-6 border-t border-gray-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-mono">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-gray-500">GST</span>
                <input type="number" className="input w-16 text-xs py-1 text-center" {...register('gst')} />
                <span className="text-gray-400 text-xs">%</span>
              </div>
              <span className="font-mono">{formatCurrency(gstAmount)}</span>
            </div>
            <div className="flex justify-between font-bold text-base border-t border-gray-200 pt-2 mt-2">
              <span>Total</span>
              <span className="font-mono font-bold">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <FormField label="Notes">
            <textarea className="textarea" {...register('notes')} placeholder="Payment terms, bank details, etc." />
          </FormField>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary" disabled={create.isPending || update.isPending}>
            {create.isPending || update.isPending ? 'Saving...' : isEdit ? 'Update Invoice' : 'Create Invoice'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/finance/invoices')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
