import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { travelAPI, employeeAPI, clientAPI } from '../../api/hooks'
import { PageHeader, FormField } from '../../components/common'

export default function TravelForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: { ratePerKm: 5, totalKm: 0, otherExpenses: 0 }
  })
  const { data: employees } = employeeAPI.useList({ limit: 100 })
  const { data: clients }   = clientAPI.useList({ limit: 100 })
  const { data: existing }  = travelAPI.useOne(id)
  const create = travelAPI.useCreate()
  const update = travelAPI.useUpdate()

  useEffect(() => {
    if (existing) reset({
      ...existing,
      employee: existing.employee?._id || existing.employee,
      client:   existing.client?._id   || existing.client,
    })
  }, [existing])

  const totalKm      = Number(watch('totalKm') || 0)
  const ratePerKm    = Number(watch('ratePerKm') || 5)
  const otherExpenses= Number(watch('otherExpenses') || 0)
  const travelCost   = totalKm * ratePerKm
  const totalCost    = travelCost + otherExpenses

  const onSubmit = async data => {
    const payload = { ...data, totalKm: Number(data.totalKm), ratePerKm: Number(data.ratePerKm), otherExpenses: Number(data.otherExpenses) }
    if (isEdit) await update.mutateAsync({ id, data: payload })
    else        await create.mutateAsync(payload)
    navigate('/travel')
  }

  const now = new Date()
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`

  return (
    <div className="max-w-2xl">
      <PageHeader title={isEdit ? 'Edit Travel Log' : 'New Travel Log'}
        subtitle="Submit travel expense claim"
        actions={<button className="btn btn-outline" onClick={() => navigate('/travel')}>← Back</button>}
      />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="card p-5">
          <h3 className="section-title mb-4">Trip Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Employee *" error={errors.employee?.message}>
              <select className="select" {...register('employee', { required: 'Required' })}>
                <option value="">Select employee...</option>
                {employees?.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
              </select>
            </FormField>
            <FormField label="Month *" error={errors.month?.message}>
              <input type="month" className="input" {...register('month', { required: 'Required' })}
                defaultValue={defaultMonth} />
            </FormField>
            <div className="col-span-2">
              <FormField label="Purpose of Travel *" error={errors.purpose?.message}>
                <input className="input" {...register('purpose', { required: 'Required' })}
                  placeholder="e.g. Initial Meeting with Client, Site Visit" />
              </FormField>
            </div>
            <FormField label="Client / College Visited">
              <select className="select" {...register('client')}>
                <option value="">None</option>
                {clients?.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Location">
              <input className="input" {...register('location')} placeholder="City / Address" />
            </FormField>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Distance & Cost</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Total KMs Travelled *" error={errors.totalKm?.message}>
              <input type="number" className="input" {...register('totalKm', { required: 'Required', min: 0 })} placeholder="0" />
            </FormField>
            <FormField label="Rate per KM (₹)">
              <input type="number" className="input" {...register('ratePerKm')} step="0.5" />
            </FormField>
            <FormField label="Other Travel Expenses (₹)">
              <input type="number" className="input" {...register('otherExpenses')} placeholder="Tolls, parking, driver..." />
            </FormField>
          </div>

          <div className="mt-5 bg-surface-2 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Cost of Travel ({totalKm} km × ₹{ratePerKm})</span>
              <span className="font-mono">₹{travelCost.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Other Expenses</span>
              <span className="font-mono">₹{otherExpenses.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between font-bold border-t border-gray-300 pt-2">
              <span>Total Claim Amount</span>
              <span className="font-mono text-accent-green">₹{totalCost.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <FormField label="Remarks">
            <textarea className="textarea" {...register('remarks')} placeholder="Any additional notes..." />
          </FormField>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary" disabled={create.isPending || update.isPending}>
            {create.isPending || update.isPending ? 'Saving...' : isEdit ? 'Update Log' : 'Submit Travel Log'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/travel')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
