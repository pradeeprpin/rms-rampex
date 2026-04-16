import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { employeeAPI, useLeaves, useAddPerformance } from '../../api/hooks'
import { PageHeader, Badge, Modal, FormField, formatDate, formatCurrency, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'
import { Star } from 'lucide-react'
import api from '../../api/axios'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'

const TABS = ['Overview','Salary','Leaves','Performance','Documents']

function Field({ label, value }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="text-sm font-medium">{value || '—'}</div>
    </div>
  )
}

function StarRating({ value }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(n => (
        <Star key={n} size={14} className={n <= value ? 'text-amber-400 fill-amber-400' : 'text-gray-300'} />
      ))}
    </div>
  )
}

export default function EmployeeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tab, setTab] = useState('Overview')
  const [showLeave, setShowLeave] = useState(false)
  const [showReview, setShowReview] = useState(false)
  const qc = useQueryClient()

  const { data: emp, isLoading }  = employeeAPI.useOne(id)
  const { data: leaves }          = useLeaves({})
  const addPerformance            = useAddPerformance()
  const canEdit                   = ['admin','hr'].includes(user?.role)

  const { register: regL, handleSubmit: hsL, reset: resetL } = useForm()
  const { register: regR, handleSubmit: hsR, reset: resetR } = useForm()

  const myLeaves = leaves?.filter(l => l.employee?._id === id || l.employee === id) || []

  const onLeave = async data => {
    try {
      const from = new Date(data.fromDate), to = new Date(data.toDate)
      const days = Math.ceil((to - from) / (1000*60*60*24)) + 1
      await api.post('/hr/leaves', { ...data, days, employee: id })
      qc.invalidateQueries(['leaves'])
      toast.success('Leave applied!')
      resetL(); setShowLeave(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const onReview = async data => {
    await addPerformance.mutateAsync({ empId: id, data: { ...data, rating: Number(data.rating) } })
    resetR(); setShowReview(false)
  }

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>
  if (!emp) return <div className="text-center py-16 text-gray-400">Employee not found</div>

  const gross      = (emp.salary?.basic||0) + (emp.salary?.hra||0) + (emp.salary?.allowances||0)
  const deductions = (emp.salary?.pfEmployee||0) + (emp.salary?.tds||0)
  const net        = gross - deductions

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={emp.name}
        subtitle={`${emp.employeeId} · ${emp.designation || ''} · ${emp.department || ''}`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={() => navigate('/employees')}>← Back</button>
            {canEdit && <button className="btn btn-primary" onClick={() => navigate(`/employees/${id}/edit`)}>Edit</button>}
          </div>
        }
      />

      <div className="flex gap-3 mb-5">
        <Badge status={emp.status} />
        <span className={`badge ${emp.employeeType === 'full_time_trainer' ? 'badge-teal' : 'badge-blue'}`}>
          {emp.employeeType === 'full_time_trainer' ? 'Full-Time Trainer' : 'Staff'}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200 mb-6">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-all
              ${tab === t ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-brand'}`}>
            {t}
            {t === 'Leaves' && myLeaves.filter(l=>l.status==='pending').length > 0 &&
              <span className="ml-1.5 bg-amber-100 text-amber-700 text-xs px-1.5 py-0.5 rounded-full">
                {myLeaves.filter(l=>l.status==='pending').length}
              </span>
            }
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'Overview' && (
        <div className="grid grid-cols-2 gap-5">
          <div className="card p-5">
            <h3 className="section-title mb-4">Personal Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Email"       value={emp.email} />
              <Field label="Phone"       value={emp.phone} />
              <Field label="Gender"      value={emp.gender} />
              <Field label="Joining Date" value={formatDate(emp.joiningDate)} />
              <Field label="PAN"         value={emp.pan} />
              <Field label="Aadhaar"     value={emp.aadhaar ? `XXXX XXXX ${emp.aadhaar.slice(-4)}` : '—'} />
              <div className="col-span-2"><Field label="Address" value={emp.address} /></div>
            </div>
          </div>
          <div className="card p-5">
            <h3 className="section-title mb-4">Skills</h3>
            {emp.skills?.length ? (
              <div className="flex flex-wrap gap-2">
                {emp.skills.map(s => (
                  <span key={s} className="bg-brand text-white px-3 py-1 rounded-full text-xs font-medium">{s}</span>
                ))}
              </div>
            ) : <p className="text-sm text-gray-400">No skills listed</p>}
          </div>
        </div>
      )}

      {/* SALARY */}
      {tab === 'Salary' && (
        <div className="grid grid-cols-2 gap-5">
          <div className="card p-5">
            <h3 className="section-title mb-4">Monthly Salary Breakdown</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm border-b border-gray-100 pb-2">
                <span className="text-gray-500">Basic</span>
                <span className="font-mono">₹{(emp.salary?.basic||0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm border-b border-gray-100 pb-2">
                <span className="text-gray-500">HRA</span>
                <span className="font-mono">₹{(emp.salary?.hra||0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm border-b border-gray-100 pb-2">
                <span className="text-gray-500">Allowances</span>
                <span className="font-mono">₹{(emp.salary?.allowances||0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-semibold text-sm border-b border-gray-200 pb-2">
                <span>Gross Salary</span>
                <span className="font-mono">₹{gross.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm text-red-600 border-b border-gray-100 pb-2">
                <span>PF (Employee)</span>
                <span className="font-mono">- ₹{(emp.salary?.pfEmployee||0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm text-red-600 border-b border-gray-100 pb-2">
                <span>TDS</span>
                <span className="font-mono">- ₹{(emp.salary?.tds||0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-bold text-base border-t-2 border-gray-300 pt-3">
                <span>Net Pay</span>
                <span className="font-mono text-green-700">₹{net.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <h3 className="section-title mb-4">Bank Details</h3>
            <div className="space-y-3">
              <Field label="Bank Name"    value={emp.bank?.bankName} />
              <Field label="Account No."  value={emp.bank?.accountNo ? `XXXX${emp.bank.accountNo.slice(-4)}` : '—'} />
              <Field label="IFSC"         value={emp.bank?.ifsc} />
              <Field label="Account Type" value={emp.bank?.accountType} />
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <Field label="PF (Employer)" value={`₹${(emp.salary?.pfEmployer||0).toLocaleString('en-IN')} /month`} />
            </div>
          </div>
        </div>
      )}

      {/* LEAVES */}
      {tab === 'Leaves' && (
        <div>
          <div className="flex justify-end mb-4">
            <button className="btn btn-primary btn-sm" onClick={() => setShowLeave(true)}>+ Apply Leave</button>
          </div>
          {!myLeaves.length ? (
            <div className="card p-10 text-center text-gray-400">No leave requests yet</div>
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead className="bg-surface-3">
                  <tr>
                    <th className="table-th">Type</th>
                    <th className="table-th">From</th>
                    <th className="table-th">To</th>
                    <th className="table-th">Days</th>
                    <th className="table-th">Reason</th>
                    <th className="table-th">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myLeaves.map(lv => (
                    <tr key={lv._id} className="border-b border-gray-100">
                      <td className="table-td capitalize">{lv.type}</td>
                      <td className="table-td text-xs">{formatDate(lv.fromDate)}</td>
                      <td className="table-td text-xs">{formatDate(lv.toDate)}</td>
                      <td className="table-td text-center font-mono">{lv.days}</td>
                      <td className="table-td text-xs text-gray-500 max-w-[180px] truncate">{lv.reason || '—'}</td>
                      <td className="table-td"><Badge status={lv.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PERFORMANCE */}
      {tab === 'Performance' && (
        <div>
          {canEdit && (
            <div className="flex justify-end mb-4">
              <button className="btn btn-primary btn-sm" onClick={() => setShowReview(true)}>+ Add Review</button>
            </div>
          )}
          {!emp.performance?.length ? (
            <div className="card p-10 text-center text-gray-400">No performance reviews yet</div>
          ) : (
            <div className="space-y-4">
              {[...emp.performance].reverse().map((p, i) => (
                <div key={i} className="card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-semibold text-sm">{p.period}</div>
                      <div className="text-xs text-gray-400">Reviewed: {formatDate(p.createdAt)}</div>
                    </div>
                    <StarRating value={p.rating} />
                  </div>
                  {p.notes && <p className="text-sm text-gray-600 mb-2"><strong>Notes:</strong> {p.notes}</p>}
                  {p.goals && <p className="text-sm text-gray-600"><strong>Goals:</strong> {p.goals}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DOCUMENTS */}
      {tab === 'Documents' && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="section-title">Documents</h3>
            {canEdit && <button className="btn btn-outline btn-sm">+ Upload</button>}
          </div>
          {!emp.documents?.length ? (
            <div className="p-10 text-center text-gray-400">No documents uploaded yet</div>
          ) : (
            <table className="w-full">
              <thead className="bg-surface-3">
                <tr><th className="table-th">Document Name</th><th className="table-th">Uploaded</th><th className="table-th">Actions</th></tr>
              </thead>
              <tbody>
                {emp.documents.map((d, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="table-td font-medium">{d.name}</td>
                    <td className="table-td text-xs text-gray-400">{formatDate(d.uploadedAt)}</td>
                    <td className="table-td">
                      {d.fileUrl ? <a href={d.fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">⬇️ Download</a> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Leave Modal */}
      <Modal open={showLeave} onClose={() => { setShowLeave(false); resetL() }} title={`Apply Leave — ${emp.name}`}
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShowLeave(false); resetL() }}>Cancel</button>
          <button className="btn btn-primary" onClick={hsL(onLeave)}>Submit</button>
        </>}
      >
        <div className="space-y-4">
          <FormField label="Leave Type">
            <select className="select" {...regL('type')}>
              <option value="casual">Casual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="earned">Earned Leave</option>
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="From Date"><input type="date" className="input" {...regL('fromDate', { required: true })} /></FormField>
            <FormField label="To Date"><input type="date" className="input" {...regL('toDate', { required: true })} /></FormField>
          </div>
          <FormField label="Reason"><textarea className="textarea" {...regL('reason')} placeholder="Reason for leave…" /></FormField>
        </div>
      </Modal>

      {/* Performance Review Modal */}
      <Modal open={showReview} onClose={() => { setShowReview(false); resetR() }} title={`Add Performance Review — ${emp.name}`}
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShowReview(false); resetR() }}>Cancel</button>
          <button className="btn btn-primary" onClick={hsR(onReview)} disabled={addPerformance.isPending}>Save Review</button>
        </>}
      >
        <div className="space-y-4">
          <FormField label="Period *">
            <input className="input" {...regR('period', { required: true })} placeholder="e.g. Q1-2025, Jan 2025" />
          </FormField>
          <FormField label="Rating (1–5) *">
            <select className="select" {...regR('rating', { required: true })}>
              <option value="">Select rating…</option>
              <option value="5">5 — Exceptional</option>
              <option value="4">4 — Above Average</option>
              <option value="3">3 — Meets Expectations</option>
              <option value="2">2 — Needs Improvement</option>
              <option value="1">1 — Unsatisfactory</option>
            </select>
          </FormField>
          <FormField label="Notes / Feedback">
            <textarea className="textarea" {...regR('notes')} placeholder="Performance observations, strengths, areas to improve…" />
          </FormField>
          <FormField label="Goals for Next Period">
            <textarea className="textarea" {...regR('goals')} placeholder="What should this employee focus on next?" />
          </FormField>
        </div>
      </Modal>
    </div>
  )
}
