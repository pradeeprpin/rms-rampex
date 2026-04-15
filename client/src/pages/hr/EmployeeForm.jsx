import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { employeeAPI } from '../../api/hooks'
import { PageHeader, FormField } from '../../components/common'
import { X } from 'lucide-react'

export default function EmployeeForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const [skills, setSkills] = useState([])
  const [skillInput, setSkillInput] = useState('')
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const { data: existing } = employeeAPI.useOne(id)
  const create = employeeAPI.useCreate()
  const update = employeeAPI.useUpdate()

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name, email: existing.email, phone: existing.phone,
        type: existing.type, role: existing.role, department: existing.department,
        joiningDate: existing.joiningDate?.slice(0,10),
        address: existing.address, pan: existing.pan, aadhaar: existing.aadhaar,
        gender: existing.gender, status: existing.status,
        'bank.bankName': existing.bank?.bankName, 'bank.accountNo': existing.bank?.accountNo,
        'bank.ifsc': existing.bank?.ifsc, 'bank.accountType': existing.bank?.accountType,
        'salary.basic': existing.salary?.basic, 'salary.allowances': existing.salary?.allowances,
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
      bank: { bankName: data['bank.bankName'], accountNo: data['bank.accountNo'], ifsc: data['bank.ifsc'], accountType: data['bank.accountType'] },
      salary: { basic: Number(data['salary.basic']||0), allowances: Number(data['salary.allowances']||0) }
    }
    if (isEdit) await update.mutateAsync({ id, data: payload })
    else        await create.mutateAsync(payload)
    navigate('/hr')
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title={isEdit ? 'Edit Employee' : 'Add Employee'}
        actions={<button className="btn btn-outline" onClick={() => navigate('/hr')}>← Back</button>}
      />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="card p-5">
          <h3 className="section-title mb-4">Personal Details</h3>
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
            <FormField label="Gender">
              <select className="select" {...register('gender')}>
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </FormField>
            <FormField label="Joining Date">
              <input type="date" className="input" {...register('joiningDate')} />
            </FormField>
            <FormField label="Employment Type *">
              <select className="select" {...register('type', { required: 'Required' })}>
                <option value="">Select...</option>
                <option value="permanent">Permanent</option>
                <option value="freelance">Freelance</option>
              </select>
            </FormField>
            <FormField label="Status">
              <select className="select" {...register('status')}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on_leave">On Leave</option>
              </select>
            </FormField>
            <FormField label="Role / Designation">
              <input className="input" {...register('role')} placeholder="e.g. Senior Trainer" />
            </FormField>
            <FormField label="Department">
              <input className="input" {...register('department')} placeholder="e.g. Training" />
            </FormField>
            <div className="col-span-2">
              <FormField label="Address">
                <textarea className="textarea" {...register('address')} placeholder="Full address..." />
              </FormField>
            </div>
            <FormField label="PAN Number">
              <input className="input font-mono" {...register('pan')} placeholder="ABCDE1234F" />
            </FormField>
            <FormField label="Aadhaar Number">
              <input className="input font-mono" {...register('aadhaar')} placeholder="XXXX XXXX XXXX" />
            </FormField>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Skills</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            {skills.map(s => (
              <span key={s} className="flex items-center gap-1 bg-brand text-white px-2.5 py-1 rounded-full text-xs font-medium">
                {s}
                <button type="button" onClick={() => setSkills(skills.filter(sk => sk !== s))}><X size={11}/></button>
              </span>
            ))}
          </div>
          <input className="input" value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={addSkill}
            placeholder="Type a skill and press Enter (e.g. Python, AWS, Agile)" />
          <p className="text-xs text-gray-400 mt-1">Press Enter to add each skill</p>
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Bank Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Bank Name">
              <input className="input" {...register('bank.bankName')} placeholder="HDFC Bank" />
            </FormField>
            <FormField label="Account Number">
              <input className="input font-mono" {...register('bank.accountNo')} />
            </FormField>
            <FormField label="IFSC Code">
              <input className="input font-mono" {...register('bank.ifsc')} placeholder="HDFC0001234" />
            </FormField>
            <FormField label="Account Type">
              <select className="select" {...register('bank.accountType')}>
                <option value="savings">Savings</option>
                <option value="current">Current</option>
              </select>
            </FormField>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="section-title mb-4">Salary (Permanent Staff Only)</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Basic Salary (₹/month)">
              <input type="number" className="input" {...register('salary.basic')} placeholder="0" />
            </FormField>
            <FormField label="Allowances (₹/month)">
              <input type="number" className="input" {...register('salary.allowances')} placeholder="0" />
            </FormField>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary" disabled={create.isPending || update.isPending}>
            {create.isPending || update.isPending ? 'Saving...' : isEdit ? 'Update Employee' : 'Add Employee'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/hr')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
