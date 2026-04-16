import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { freelancerAPI, useFreelancerEngagements } from '../../api/hooks'
import { PageHeader, Badge, formatDate, formatCurrency, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios'
import toast from 'react-hot-toast'

const TABS = ['Profile','Engagements & Payments','Bank Details','Contracts']

function Field({ label, value }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="text-sm font-medium">{value || '—'}</div>
    </div>
  )
}

export default function FreelancerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tab, setTab] = useState('Profile')
  const qc = useQueryClient()

  const { data: fl, isLoading }     = freelancerAPI.useOne(id)
  const { data: engData, isLoading: engLoading } = useFreelancerEngagements(id)

  const markPaid = useMutation({
    mutationFn: (engId) => api.put(`/tms/${engId}`, { 'financials.trainerPayStatus': 'paid' }).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries(['fl-engagements', id]); toast.success('Marked as paid!') },
    onError: () => toast.error('Failed to update')
  })

  // Generate a simple invoice summary
  const generateInvoice = (eng) => {
    const lines = [
      `PAYMENT ADVICE`,
      `─────────────────────────────`,
      `Freelancer: ${fl?.name}`,
      `PAN: ${fl?.pan || 'N/A'}`,
      ``,
      `Engagement: ${eng.courseName}`,
      `Client: ${eng.client?.name}`,
      `Period: ${formatDate(eng.startDate)} – ${formatDate(eng.endDate)}`,
      ``,
      `Amount: ₹${(eng.financials?.trainerFee || 0).toLocaleString('en-IN')}`,
      `Status: ${eng.financials?.trainerPayStatus?.toUpperCase()}`,
      `─────────────────────────────`,
      `Bank: ${fl?.bank?.bankName || 'N/A'}`,
      `A/C: ${fl?.bank?.accountNo || 'N/A'}`,
      `IFSC: ${fl?.bank?.ifsc || 'N/A'}`,
    ].join('\n')
    const blob = new Blob([lines], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `Payment_${fl?.name}_${eng.engagementId}.txt`
    a.click(); URL.revokeObjectURL(url)
    toast.success('Payment advice downloaded!')
  }

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>
  if (!fl) return <div className="text-center py-16 text-gray-400">Freelancer not found</div>

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={fl.name}
        subtitle={`${fl.freelancerId} · ${fl.expertise || 'Freelance Trainer'}`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={() => navigate('/freelancers')}>← Back</button>
            {['admin','hr'].includes(user?.role) && (
              <button className="btn btn-primary" onClick={() => navigate(`/freelancers/${id}/edit`)}>Edit</button>
            )}
          </div>
        }
      />

      <div className="flex gap-3 mb-5">
        <Badge status={fl.status} />
        <span className="badge badge-teal">Freelancer</span>
        {fl.defaultDayRate > 0 && (
          <span className="badge badge-gray font-mono">₹{fl.defaultDayRate.toLocaleString('en-IN')}/day</span>
        )}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        <div className="stat-card">
          <div className="stat-label">Total Earned</div>
          <div className="stat-value text-green-700">{formatCurrency(engData?.totalEarned)}</div>
          <div className="stat-sub">Paid engagements</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Payment</div>
          <div className="stat-value text-amber-600">{formatCurrency(engData?.totalPending)}</div>
          <div className="stat-sub">Awaiting release</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Engagements</div>
          <div className="stat-value">{engData?.engagements?.length || 0}</div>
          <div className="stat-sub">All time</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200 mb-6">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-all
              ${tab === t ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-brand'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* PROFILE */}
      {tab === 'Profile' && (
        <div className="grid grid-cols-2 gap-5">
          <div className="card p-5">
            <h3 className="section-title mb-4">Contact Details</h3>
            <div className="space-y-3">
              <Field label="Email"      value={fl.email} />
              <Field label="Phone"      value={fl.phone} />
              <Field label="Address"    value={fl.address} />
              <Field label="PAN"        value={fl.pan} />
              <Field label="GST Number" value={fl.gst} />
            </div>
          </div>
          <div className="card p-5">
            <h3 className="section-title mb-4">Skills</h3>
            {fl.skills?.length ? (
              <div className="flex flex-wrap gap-2">
                {fl.skills.map(s => (
                  <span key={s} className="bg-brand text-white px-3 py-1 rounded-full text-xs font-medium">{s}</span>
                ))}
              </div>
            ) : <p className="text-sm text-gray-400">No skills listed</p>}
          </div>
        </div>
      )}

      {/* ENGAGEMENTS & PAYMENTS */}
      {tab === 'Engagements & Payments' && (
        <div>
          {engLoading ? (
            <div className="flex justify-center py-10"><Spinner /></div>
          ) : !engData?.engagements?.length ? (
            <div className="card p-10 text-center text-gray-400">No engagements assigned yet</div>
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead className="bg-surface-3">
                  <tr>
                    <th className="table-th">Engagement</th>
                    <th className="table-th">Client</th>
                    <th className="table-th">Dates</th>
                    <th className="table-th">Eng. Status</th>
                    <th className="table-th text-right">Fee</th>
                    <th className="table-th">Pay Status</th>
                    <th className="table-th">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {engData.engagements.map(e => (
                    <tr key={e._id} className="border-b border-gray-100 hover:bg-surface-2">
                      <td className="table-td">
                        <div className="font-medium text-sm">{e.courseName}</div>
                        <div className="text-xs font-mono text-gray-400">{e.engagementId}</div>
                      </td>
                      <td className="table-td text-sm text-gray-600">{e.client?.name}</td>
                      <td className="table-td text-xs text-gray-500">
                        {formatDate(e.startDate)} – {formatDate(e.endDate)}
                      </td>
                      <td className="table-td"><Badge status={e.status} /></td>
                      <td className="table-td text-right font-mono font-semibold">
                        {formatCurrency(e.financials?.trainerFee)}
                      </td>
                      <td className="table-td"><Badge status={e.financials?.trainerPayStatus} /></td>
                      <td className="table-td">
                        <div className="flex gap-2">
                          {e.status === 'completed' && e.financials?.trainerPayStatus === 'pending' && ['admin','hr','finance'].includes(user?.role) && (
                            <button className="btn btn-success btn-sm"
                              onClick={() => markPaid.mutate(e._id)}
                              disabled={markPaid.isPending}>
                              Mark Paid
                            </button>
                          )}
                          <button className="btn btn-outline btn-sm" onClick={() => generateInvoice(e)}>
                            ⬇️ Invoice
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* BANK DETAILS */}
      {tab === 'Bank Details' && (
        <div className="card p-5 max-w-md">
          <h3 className="section-title mb-4">Bank Details</h3>
          <div className="space-y-4">
            <Field label="Bank Name"    value={fl.bank?.bankName} />
            <Field label="Account No."  value={fl.bank?.accountNo ? `XXXX${fl.bank.accountNo.slice(-4)}` : '—'} />
            <Field label="IFSC"         value={fl.bank?.ifsc} />
            <Field label="Account Type" value={fl.bank?.accountType} />
          </div>
        </div>
      )}

      {/* CONTRACTS */}
      {tab === 'Contracts' && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="section-title">Contracts & Agreements</h3>
            {['admin','hr'].includes(user?.role) && (
              <button className="btn btn-outline btn-sm">+ Upload Contract</button>
            )}
          </div>
          {!fl.contracts?.length ? (
            <div className="p-10 text-center text-gray-400">No contracts uploaded yet</div>
          ) : (
            <table className="w-full">
              <thead className="bg-surface-3">
                <tr><th className="table-th">Document</th><th className="table-th">Uploaded</th><th className="table-th">Download</th></tr>
              </thead>
              <tbody>
                {fl.contracts.map((c, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="table-td font-medium">{c.name}</td>
                    <td className="table-td text-xs text-gray-400">{formatDate(c.uploadedAt)}</td>
                    <td className="table-td">
                      {c.fileUrl ? <a href={c.fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">⬇️ Download</a> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
