import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { freelancerAPI } from '../../api/hooks'
import { PageHeader, FormField } from '../../components/common'
import { X } from 'lucide-react'

export default function FreelancerForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const [skills, setSkills] = useState([])
  const [skillInput, setSkillInput] = useState('')
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const { data: existing } = freelancerAPI.useOne(id)
  const create = freelancerAPI.useCreate()
  const update = freelancerAPI.useUpdate()

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name, email: existing.email, phone: existing.phone,
        expertise: existing.expertise, address: existing.address,
        pan: existing.pan, gst: existing.gst, status: existing.status,
        defaultDayRate: existing.defaultDayRate,
        'bank.bankName': existing.bank?.bankName,
        'bank.accountNo': existing.bank?.accountNo,
        'bank.ifsc': existing.bank?.ifsc,
        'bank.accountType': existing.bank?.accountType,
      })
      setSkills(existing.skills || [])
    }
  }, [existing])

  const addSkill = e => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault()
      if (!skills.includes(skillInput.trim())) setSkills([...skills, skillInput.trim()])
      setSkillInput('')
    }
  }

  const onSubmit = async data => {
    const payload = {
      ...data,
      skills,
      defaultDayRate: Number(data.defaultDayRate || 0),
      bank: {
        bankName: data['bank.bankName'], accountNo: data['bank.accountNo'],
        ifsc: data['bank.ifsc'], accountType: data['bank.accountType']
      }
    }
    if (isEdit) await update.mutateAsync({ id, data: payload })
    else        await create.mutateAsync(payload)
    navigate('/freelancers')
  }

  return (
    <div className="max-w-2xl">
      <PageHeader
        title={isEdit ? 'Edit Freelancer' : 'Add Freelancer'}
        subtitle="Freelance trainer — per engagement"
        actions={<button className="btn btn-outline" onClick={() => navigate('/freelancers')}>← Back</button>}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Profile */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Profile</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <FormField label="Full Name *" error={errors.name?.message}>
                <input className="input" {...register('name', { required: 'Required' })} placeholder="Full name" />
              </FormField>
            </div>
            <FormField label="Email *" error={errors.email?.message}>
              <input type="email" className="input" {...register('email', { required: 'Required' })} />
            </FormField>
            <FormField label="Phone">
              <input className="input" {...register('phone')} placeholder="+91 XXXXX XXXXX" />
            </FormField>
            <div className="col-span-2">
              <FormField label="Expertise / Specialisation">
                <input className="input" {...register('expertise')} placeholder="e.g. Java & DevOps Specialist, Data Science Trainer" />
              </FormField>
            </div>
            <FormField label="Default Day Rate (₹)">
              <input type="number" className="input" {...register('defaultDayRate')} placeholder="e.g. 7000" />
            </FormField>
            <FormField label="Status">
              <select className="select" {...register('status')}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </FormField>
            <FormField label="PAN Number">
              <input className="input font-mono uppercase" {...register('pan')} placeholder="ABCDE1234F" />
            </FormField>
            <FormField label="GST Number (if any)">
              <input className="input font-mono" {...register('gst')} placeholder="Optional" />
            </FormField>
            <div className="col-span-2">
              <FormField label="Address">
                <textarea className="textarea" {...register('address')} placeholder="Full address…" />
              </FormField>
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="card p-5">
          <h3 className="section-title mb-3">Skills</h3>
          <div className="flex flex-wrap gap-2 mb-3 min-h-[32px]">
            {skills.map(s => (
              <span key={s} className="flex items-center gap-1 bg-brand text-white px-2.5 py-1 rounded-full text-xs font-medium">
                {s}
                <button type="button" onClick={() => setSkills(skills.filter(sk => sk !== s))}><X size={11}/></button>
              </span>
            ))}
          </div>
          <input className="input" value={skillInput} onChange={e => setSkillInput(e.target.value)}
            onKeyDown={addSkill} placeholder="e.g. Python, AWS, PMP… press Enter to add" />
        </div>

        {/* Bank */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Bank Details (for payments)</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Bank Name">
              <input className="input" {...register('bank.bankName')} placeholder="HDFC Bank" />
            </FormField>
            <FormField label="Account Number">
              <input className="input font-mono" {...register('bank.accountNo')} />
            </FormField>
            <FormField label="IFSC Code">
              <input className="input font-mono uppercase" {...register('bank.ifsc')} placeholder="HDFC0001234" />
            </FormField>
            <FormField label="Account Type">
              <select className="select" {...register('bank.accountType')}>
                <option value="savings">Savings</option>
                <option value="current">Current</option>
              </select>
            </FormField>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary" disabled={create.isPending || update.isPending}>
            {create.isPending || update.isPending ? 'Saving…' : isEdit ? 'Update Freelancer' : 'Add Freelancer'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/freelancers')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
