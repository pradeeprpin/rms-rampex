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
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm()
  const { data: existing } = employeeAPI.useOne(id)
  const create = employeeAPI.useCreate()
  const update = employeeAPI.useUpdate()

  const basic      = Number(watch('salary.basic') || 0)
  const hra        = Number(watch('salary.hra') || 0)
  const allowances = Number(watch('salary.allowances') || 0)
  const pfEmp      = Number(watch('salary.pfEmployee') || 0)
  const tds        = Number(watch('salary.tds') || 0)
  const gross      = basic + hra + allowances
  const net        = gross - pfEmp - tds

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name, email: existing.email, phone: existing.phone,
        employeeType: existing.employeeType, designation: existing.designation,
        department: existing.department, joiningDate: existing.joiningDate?.slice(0,10),
        gender: existing.gender, address: existing.address,
        pan: existing.pan, aadhaar: existing.aadhaar, status: existing.status,
        'salary.basic': existing.salary?.basic,
        'salary.hra': existing.salary?.hra,
        'salary.allowances': existing.salary?.allowances,
        'salary.pfEmployee': existing.salary?.pfEmployee,
        'salary.pfEmployer': existing.salary?.pfEmployer,
        'salary.tds': existing.salary?.tds,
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
      salary: {
        basic: Number(data['salary.basic'] || 0),
        hra: Number(data['salary.hra'] || 0),
        allowances: Number(data['salary.allowances'] || 0),
        pfEmployee: Number(data['salary.pfEmployee'] || 0),
        pfEmployer: Number(data['salary.pfEmployer'] || 0),
        tds: Number(data['salary.tds'] || 0),
      },
      bank: {
        bankName: data['bank.bankName'], accountNo: data['bank.accountNo'],
        ifsc: data['bank.ifsc'], accountType: data['bank.accountType']
      }
    }
    if (isEdit) await update.mutateAsync({ id, data: payload })
    else        await create.mutateAsync(payload)
    navigate('/employees')
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={isEdit ? 'Edit Employee' : 'Add Employee'}
        subtitle="Full-time staff or full-time trainer"
        actions={<button className="btn btn-outline" onClick={() => navigate('/employees')}>← Back</button>}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Personal */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Personal Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <FormField label="Full Name *" error={errors.name?.message}>
                <input className="input" {...register('name', { required: 'Required' })} placeholder="Full name" />
              </FormField>
            </div>
            <FormField label="Employee Type *" error={errors.employeeType?.message}>
              <select className="select" {...register('employeeType', { required: 'Required' })}>
                <option value="">Select type…</option>
                <option value="full_time_trainer">Full-Time Trainer</option>
                <option value="staff">Staff (HR / Finance / BDM / Admin)</option>
              </select>
            </FormField>
            <FormField label="Designation">
              <input className="input" {...register('designation')} placeholder="e.g. Senior Trainer, BDM" />
            </FormField>
            <FormField label="Department">
              <input className="input" {...register('department')} placeholder="e.g. Training, Sales, HR" />
            </FormField>
            <FormField label="Joining Date">
              <input type="date" className="input" {...register('joiningDate')} />
            </FormField>
            <FormField label="Email *" error={errors.email?.message}>
              <input type="email" className="input" {...register('email', { required: 'Required' })} />
            </FormField>
            <FormField label="Phone">
              <input className="input" {...register('phone')} placeholder="+91 XXXXX XXXXX" />
            </FormField>
            <FormField label="Gender">
              <select className="select" {...register('gender')}>
                <option value="">Select…</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </FormField>
            <FormField label="Status">
              <select className="select" {...register('status')}>
                <option value="active">Active</option>
                <option value="on_leave">On Leave</option>
                <option value="inactive">Inactive</option>
              </select>
            </FormField>
            <div className="col-span-2">
              <FormField label="Address">
                <textarea className="textarea" {...register('address')} placeholder="Full address…" />
              </FormField>
            </div>
            <FormField label="PAN Number">
              <input className="input font-mono uppercase" {...register('pan')} placeholder="ABCDE1234F" />
            </FormField>
            <FormField label="Aadhaar Number">
              <input className="input font-mono" {...register('aadhaar')} placeholder="XXXX XXXX XXXX" />
            </FormField>
          </div>
        </div>

        {/* Skills */}
        <div className="card p-5">
          <h3 className="section-title mb-3">Skills</h3>
          <p className="text-xs text-gray-400 mb-3">Relevant for full-time trainers. Type and press Enter.</p>
          <div className="flex flex-wrap gap-2 mb-3 min-h-[32px]">
            {skills.map(s => (
              <span key={s} className="flex items-center gap-1 bg-brand text-white px-2.5 py-1 rounded-full text-xs font-medium">
                {s}
                <button type="button" onClick={() => setSkills(skills.filter(sk => sk !== s))}><X size={11}/></button>
              </span>
            ))}
          </div>
          <input className="input" value={skillInput} onChange={e => setSkillInput(e.target.value)}
            onKeyDown={addSkill} placeholder="e.g. Python, AWS, Project Management…" />
        </div>

        {/* Salary */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Salary Structure (Monthly)</h3>
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Basic (₹)">
              <input type="number" className="input" {...register('salary.basic')} placeholder="0" />
            </FormField>
            <FormField label="HRA (₹)">
              <input type="number" className="input" {...register('salary.hra')} placeholder="0" />
            </FormField>
            <FormField label="Other Allowances (₹)">
              <input type="number" className="input" {...register('salary.allowances')} placeholder="0" />
            </FormField>
            <FormField label="PF — Employee (₹)">
              <input type="number" className="input" {...register('salary.pfEmployee')} placeholder="0" />
            </FormField>
            <FormField label="PF — Employer (₹)">
              <input type="number" className="input" {...register('salary.pfEmployer')} placeholder="0" />
            </FormField>
            <FormField label="TDS (₹)">
              <input type="number" className="input" {...register('salary.tds')} placeholder="0" />
            </FormField>
          </div>
          {/* Live preview */}
          <div className="mt-4 bg-surface-2 rounded-lg p-4 grid grid-cols-3 gap-4 text-sm">
            <div><div className="text-xs text-gray-400 mb-1">Gross</div><div className="font-mono font-semibold">₹{gross.toLocaleString('en-IN')}</div></div>
            <div><div className="text-xs text-gray-400 mb-1">Deductions</div><div className="font-mono font-semibold text-red-600">- ₹{(pfEmp + tds).toLocaleString('en-IN')}</div></div>
            <div><div className="text-xs text-gray-400 mb-1">Net Pay</div><div className="font-mono font-bold text-green-700 text-base">₹{net.toLocaleString('en-IN')}</div></div>
          </div>
        </div>

        {/* Bank */}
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
            {create.isPending || update.isPending ? 'Saving…' : isEdit ? 'Update Employee' : 'Add Employee'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/employees')}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
