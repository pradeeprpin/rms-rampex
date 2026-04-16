import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { tmsAPI, clientAPI, employeeAPI, freelancerAPI } from '../../api/hooks'
import { PageHeader, FormField, Spinner } from '../../components/common'

export default function EngagementForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm()

  const { data: clients }   = clientAPI.useList({ limit: 100 })
  const { data: ftTrainers }   = employeeAPI.useList({ type: 'full_time_trainer', status: 'active' })
  const { data: flTrainers }   = freelancerAPI.useList({ status: 'active' })
  const { data: existing }  = tmsAPI.useOne(id)
  const createEng = tmsAPI.useCreate()
  const updateEng = tmsAPI.useUpdate()

  useEffect(() => { if (existing) reset(flattenEngagement(existing)) }, [existing])

  function flattenEngagement(e) {
    return {
      client: e.client?._id || e.client,
      courseName: e.courseName, trainingType: e.trainingType,
      status: e.status,
      startDate: e.startDate?.slice(0,10), endDate: e.endDate?.slice(0,10),
      trainingDays: e.trainingDays, participants: e.participants,
      venue: e.venue, remarks: e.remarks,
      trainerEmployees:   e.trainerEmployees?.map(t => t._id || t) || [],
      trainerFreelancers: e.trainerFreelancers?.map(t => t._id || t) || [],
      'financials.billedAmount':    e.financials?.billedAmount,
      'financials.clientPayStatus': e.financials?.clientPayStatus,
      'financials.trainerFee':      e.financials?.trainerFee,
      'financials.travelExpenses':  e.financials?.travelExpenses,
      'financials.otherExpenses':   e.financials?.otherExpenses,
      'financials.trainerPayStatus':e.financials?.trainerPayStatus,
    }
  }

  const onSubmit = async data => {
    const payload = {
      ...data,
      trainerEmployees:   Array.isArray(data.trainerEmployees)   ? data.trainerEmployees   : data.trainerEmployees   ? [data.trainerEmployees]   : [],
      trainerFreelancers: Array.isArray(data.trainerFreelancers) ? data.trainerFreelancers : data.trainerFreelancers ? [data.trainerFreelancers] : [],
      financials: {
        billedAmount:    Number(data['financials.billedAmount'] || 0),
        clientPayStatus: data['financials.clientPayStatus'],
        trainerFee:      Number(data['financials.trainerFee'] || 0),
        travelExpenses:  Number(data['financials.travelExpenses'] || 0),
        otherExpenses:   Number(data['financials.otherExpenses'] || 0),
        trainerPayStatus:data['financials.trainerPayStatus'],
      }
    }
    if (isEdit) await updateEng.mutateAsync({ id, data: payload })
    else        await createEng.mutateAsync(payload)
    navigate('/tms')
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title={isEdit ? 'Edit Engagement' : 'New Engagement'}
        subtitle={isEdit ? `Editing ${existing?.engagementId}` : 'Create a new training engagement'}
        actions={<button className="btn btn-outline" onClick={() => navigate('/tms')}>← Back</button>}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Core Details */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Core Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Client *" error={errors.client?.message}>
              <select className="select" {...register('client', { required: 'Required' })}>
                <option value="">Select client...</option>
                {clients?.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Course Name *" error={errors.courseName?.message}>
              <input className="input" {...register('courseName', { required: 'Required' })} placeholder="e.g. Python for Data Science" />
            </FormField>
            <FormField label="Training Type *">
              <select className="select" {...register('trainingType', { required: 'Required' })}>
                <option value="">Select...</option>
                <option value="online">Online</option>
                <option value="onsite">On-site</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </FormField>
            <FormField label="Status">
              <select className="select" {...register('status')}>
                <option value="planned">Planned</option>
                <option value="confirmed">Confirmed</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="invoiced">Invoiced</option>
                <option value="closed">Closed</option>
              </select>
            </FormField>
          </div>
        </div>

        {/* Scheduling */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Scheduling & Logistics</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start Date *">
              <input type="date" className="input" {...register('startDate', { required: 'Required' })} />
            </FormField>
            <FormField label="End Date *">
              <input type="date" className="input" {...register('endDate', { required: 'Required' })} />
            </FormField>
            <FormField label="Training Days">
              <input type="number" className="input" {...register('trainingDays')} placeholder="e.g. 5" />
            </FormField>
            <FormField label="Participants">
              <input type="number" className="input" {...register('participants')} placeholder="e.g. 30" />
            </FormField>
            <div className="col-span-2">
              <FormField label="Venue / Location">
                <input className="input" {...register('venue')} placeholder="e.g. IIT Madras Campus, Chennai" />
              </FormField>
            </div>
          </div>
        </div>

        {/* Resource Management */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Assign Trainers</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Full-Time Trainer(s)">
              <select className="select" multiple {...register('trainerEmployees')} style={{height:'120px'}}>
                {ftTrainers?.map(t => (
                  <option key={t._id} value={t._id}>
                    {t.name} {t.skills?.length ? `(${t.skills.slice(0,2).join(', ')})` : ''}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">Hold Ctrl/Cmd for multiple</p>
            </FormField>
            <FormField label="Freelance Trainer(s)">
              <select className="select" multiple {...register('trainerFreelancers')} style={{height:'120px'}}>
                {flTrainers?.map(t => (
                  <option key={t._id} value={t._id}>
                    {t.name} {t.skills?.length ? `(${t.skills.slice(0,2).join(', ')})` : ''}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">Hold Ctrl/Cmd for multiple</p>
            </FormField>
          </div>
        </div>

        {/* Financials */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Financials</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Total Billed Amount (₹)">
              <input type="number" className="input" {...register('financials.billedAmount')} placeholder="0" />
            </FormField>
            <FormField label="Client Payment Status">
              <select className="select" {...register('financials.clientPayStatus')}>
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partially Paid</option>
                <option value="paid">Paid</option>
              </select>
            </FormField>
            <FormField label="Trainer Fee (₹)">
              <input type="number" className="input" {...register('financials.trainerFee')} placeholder="0" />
            </FormField>
            <FormField label="Trainer Payment Status">
              <select className="select" {...register('financials.trainerPayStatus')}>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
              </select>
            </FormField>
            <FormField label="Travel & Accommodation (₹)">
              <input type="number" className="input" {...register('financials.travelExpenses')} placeholder="0" />
            </FormField>
            <FormField label="Other Expenses (₹)">
              <input type="number" className="input" {...register('financials.otherExpenses')} placeholder="0" />
            </FormField>
          </div>
        </div>

        {/* Remarks */}
        <div className="card p-5">
          <FormField label="Remarks">
            <textarea className="textarea" {...register('remarks')} placeholder="Any additional notes..." />
          </FormField>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary" disabled={createEng.isPending || updateEng.isPending}>
            {(createEng.isPending || updateEng.isPending) ? 'Saving...' : isEdit ? 'Update Engagement' : 'Create Engagement'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/tms')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
