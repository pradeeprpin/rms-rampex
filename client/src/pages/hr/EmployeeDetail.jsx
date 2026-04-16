import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { employeeAPI } from '../../api/hooks'
import { PageHeader, Badge, formatDate, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'

function Field({ label, value }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="text-sm font-medium">{value || '—'}</div>
    </div>
  )
}

export default function EmployeeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tab, setTab] = useState('overview')
  const canEdit = ['admin','hr'].includes(user?.role)
  const isSelf  = user?.employeeRef === id || user?.employeeRef?.toString() === id
  const { data: emp, isLoading } = employeeAPI.useOne(id)

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>
  if (!emp) return <div className="text-center py-16 text-gray-400">Employee not found</div>

  const gross  = (emp.salary?.basic || 0) + (emp.salary?.allowances || 0)
  const deductions = Math.round(gross * 0.146)
  const net = gross - deductions

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={emp.name}
        subtitle={`${emp.employeeId} · ${emp.role}`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={() => navigate('/hr')}>← Back</button>
            {canEdit &&
              <button className="btn btn-primary" onClick={() => navigate(`/hr/${id}/edit`)}>Edit</button>}
          </div>
        }
      />

      <div className="flex gap-4 mb-5">
        <Badge status={emp.status} />
        <Badge status={emp.type} />
        {emp.role && <span className="badge badge-gray">{emp.role}</span>}
      </div>

      <div className="flex gap-0 border-b border-gray-200 mb-6">
        {['overview','bank','skills'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-all capitalize
              ${tab === t ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-brand'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 gap-5">
          <div className="card p-5">
            <h3 className="section-title mb-4">Personal Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Email"      value={emp.email} />
              <Field label="Phone"      value={emp.phone} />
              <Field label="Gender"     value={emp.gender} />
              <Field label="Joining Date" value={formatDate(emp.joiningDate)} />
              <Field label="PAN"        value={emp.pan} />
              <Field label="Aadhaar"    value={emp.aadhaar ? '••••' + emp.aadhaar.slice(-4) : '—'} />
              <div className="col-span-2">
                <Field label="Address" value={emp.address} />
              </div>
            </div>
          </div>

          {emp.type === 'permanent' && (canEdit || isSelf) && (
            <div className="card p-5">
              <h3 className="section-title mb-4">Salary Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Basic</span>
                  <span className="font-mono">₹{emp.salary?.basic?.toLocaleString('en-IN') || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Allowances</span>
                  <span className="font-mono">₹{emp.salary?.allowances?.toLocaleString('en-IN') || 0}</span>
                </div>
                <div className="flex justify-between text-sm font-medium border-t border-gray-100 pt-2">
                  <span>Gross</span>
                  <span className="font-mono">₹{gross.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm text-accent-red">
                  <span>Deductions (PF+TDS ~14.6%)</span>
                  <span className="font-mono">- ₹{deductions.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between font-bold text-base border-t border-gray-200 pt-2">
                  <span>Net Pay</span>
                  <span className="font-mono text-accent-green">₹{net.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'bank' && (
        <div className="card p-5 max-w-md">
          <h3 className="section-title mb-4">Bank Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Bank Name"     value={emp.bank?.bankName} />
            <Field label="Account Type"  value={emp.bank?.accountType} />
            <Field label="Account No."   value={emp.bank?.accountNo ? '••••' + emp.bank.accountNo.slice(-4) : '—'} />
            <Field label="IFSC"          value={emp.bank?.ifsc} />
          </div>
        </div>
      )}

      {tab === 'skills' && (
        <div className="card p-5">
          <h3 className="section-title mb-4">Skills & Expertise</h3>
          {emp.skills?.length ? (
            <div className="flex flex-wrap gap-2">
              {emp.skills.map(s => (
                <span key={s} className="bg-brand text-white px-3 py-1.5 rounded-full text-sm font-medium">{s}</span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No skills listed.</p>
          )}
        </div>
      )}
    </div>
  )
}
