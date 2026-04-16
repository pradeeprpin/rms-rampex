import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { clientAPI } from '../../api/hooks'
import { PageHeader, FormField } from '../../components/common'

export default function ClientForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const { data: existing } = clientAPI.useOne(id)
  const create = clientAPI.useCreate()
  const update = clientAPI.useUpdate()

  useEffect(() => {
    if (existing) reset({
      name: existing.name, type: existing.type, gstNumber: existing.gstNumber,
      'address.street': existing.address?.street, 'address.city': existing.address?.city,
      'address.state': existing.address?.state,   'address.pincode': existing.address?.pincode,
      'contacts.0.name': existing.contacts?.[0]?.name,
      'contacts.0.email': existing.contacts?.[0]?.email,
      'contacts.0.phone': existing.contacts?.[0]?.phone,
      'contacts.0.designation': existing.contacts?.[0]?.designation,
      pipelineStage: existing.pipelineStage, notes: existing.notes
    })
  }, [existing])

  const onSubmit = async data => {
    // Only include contact if name is provided
    const contacts = data['contacts.0.name']
      ? [{ name: data['contacts.0.name'], email: data['contacts.0.email'], phone: data['contacts.0.phone'], designation: data['contacts.0.designation'], isPrimary: true }]
      : []
    const payload = {
      name: data.name, type: data.type, gstNumber: data.gstNumber,
      address: { street: data['address.street'], city: data['address.city'], state: data['address.state'], pincode: data['address.pincode'] },
      contacts,
      pipelineStage: data.pipelineStage, notes: data.notes
    }
    if (isEdit) await update.mutateAsync({ id, data: payload })
    else        await create.mutateAsync(payload)
    navigate('/crm')
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title={isEdit ? 'Edit Client' : 'Add Client'}
        actions={<button className="btn btn-outline" onClick={() => navigate('/crm')}>← Back</button>}
      />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="card p-5">
          <h3 className="section-title mb-4">Organisation Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <FormField label="Organisation Name *" error={errors.name?.message}>
                <input className="input" {...register('name', { required: 'Required' })} placeholder="e.g. IIT Madras" />
              </FormField>
            </div>
            <FormField label="Type *">
              <select className="select" {...register('type', { required: 'Required' })}>
                <option value="">Select...</option>
                <option value="college">College / University</option>
                <option value="corporate">Corporate</option>
                <option value="government">Government</option>
                <option value="other">Other</option>
              </select>
            </FormField>
            <FormField label="GST Number">
              <input className="input" {...register('gstNumber')} placeholder="e.g. 33AAACI1234A1Z5" />
            </FormField>
            <FormField label="Pipeline Stage">
              <select className="select" {...register('pipelineStage')}>
                <option value="inquiry">Inquiry</option>
                <option value="proposal_sent">Proposal Sent</option>
                <option value="negotiation">Negotiation</option>
                <option value="won">Won</option>
                <option value="lost">Lost</option>
              </select>
            </FormField>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Address</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <FormField label="Street Address">
                <input className="input" {...register('address.street')} placeholder="Street / Area" />
              </FormField>
            </div>
            <FormField label="City">
              <input className="input" {...register('address.city')} placeholder="Chennai" />
            </FormField>
            <FormField label="State">
              <input className="input" {...register('address.state')} placeholder="Tamil Nadu" />
            </FormField>
            <FormField label="Pincode">
              <input className="input" {...register('address.pincode')} placeholder="600001" />
            </FormField>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Primary Contact</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Contact Name">
              <input className="input" {...register('contacts.0.name')} placeholder="Dr. Ramesh Kumar (optional)" />
            </FormField>
            <FormField label="Designation">
              <input className="input" {...register('contacts.0.designation')} placeholder="HOD CSE" />
            </FormField>
            <FormField label="Email">
              <input type="email" className="input" {...register('contacts.0.email')} placeholder="contact@org.in" />
            </FormField>
            <FormField label="Phone">
              <input className="input" {...register('contacts.0.phone')} placeholder="+91 XXXXX XXXXX" />
            </FormField>
          </div>
        </div>

        <div className="card p-5">
          <FormField label="Notes">
            <textarea className="textarea" {...register('notes')} placeholder="Any notes about this client..." />
          </FormField>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary" disabled={create.isPending || update.isPending}>
            {create.isPending || update.isPending ? 'Saving...' : isEdit ? 'Update Client' : 'Add Client'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/crm')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
