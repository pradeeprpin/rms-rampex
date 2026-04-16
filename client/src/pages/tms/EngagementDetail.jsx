import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { tmsAPI } from '../../api/hooks'
import { PageHeader, Badge, formatCurrency, formatDate, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'

function Field({ label, value }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="text-sm font-medium">{value || '—'}</div>
    </div>
  )
}

export default function EngagementDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isTrainer = user?.role === 'trainer'
  const { data: e, isLoading } = tmsAPI.useOne(id)

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>
  if (!e) return <div className="text-center py-16 text-gray-400">Engagement not found</div>

  const totalExpenses = (e.financials?.trainerFee || 0) + (e.financials?.travelExpenses || 0) + (e.financials?.otherExpenses || 0)
  const netProfit = (e.financials?.billedAmount || 0) - totalExpenses

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={e.courseName}
        subtitle={`${e.engagementId} · ${e.client?.name}`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={() => navigate('/tms')}>← Back</button>
            {['admin','hr'].includes(user?.role) &&
              <button className="btn btn-primary" onClick={() => navigate(`/tms/${id}/edit`)}>Edit</button>}
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Status</div>
          <Badge status={e.status} />
        </div>
        <div className="card p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Type</div>
          <Badge status={e.trainingType} />
        </div>
        <div className="card p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Participants</div>
          <div className="font-display font-bold text-2xl">{e.participants || '—'}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="section-title mb-4">📅 Scheduling</h3>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Start Date"     value={formatDate(e.startDate)} />
            <Field label="End Date"       value={formatDate(e.endDate)} />
            <Field label="Training Days"  value={e.trainingDays} />
            <Field label="Venue"          value={e.venue} />
          </div>
        </div>

        {!isTrainer && (
        <div className="card p-5">
          <h3 className="section-title mb-4">💰 Financials</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Field label="Billed Amount"  value={formatCurrency(e.financials?.billedAmount)} />
            <Field label="Client Payment" value={<Badge status={e.financials?.clientPayStatus} />} />
            <Field label="Trainer Fee"    value={formatCurrency(e.financials?.trainerFee)} />
            <Field label="Trainer Status" value={<Badge status={e.financials?.trainerPayStatus} />} />
            <Field label="Travel Exp."    value={formatCurrency(e.financials?.travelExpenses)} />
            <Field label="Other Exp."     value={formatCurrency(e.financials?.otherExpenses)} />
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-3">
            <div>
              <div className="label">Total Expenses</div>
              <div className="text-sm font-semibold text-accent-red">{formatCurrency(totalExpenses)}</div>
            </div>
            <div>
              <div className="label">Net Profit</div>
              <div className={`font-display font-bold text-xl ${netProfit >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                {formatCurrency(netProfit)}
              </div>
            </div>
          </div>
        </div>
        )}

        {(e.trainerEmployees?.length > 0 || e.trainerFreelancers?.length > 0) && (
          <div className="card p-5">
            <h3 className="section-title mb-4">👨‍🏫 Trainers</h3>
            {e.trainers.map((t, i) => (
              <div key={i} className="flex items-center gap-2 py-2 border-b border-gray-100 last:border-0">
                <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white text-xs font-bold">
                  {t.name?.slice(0,2).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-gray-400 font-mono">{t.employeeId}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {e.remarks && (
          <div className="card p-5">
            <h3 className="section-title mb-3">📝 Remarks</h3>
            <p className="text-sm text-gray-600">{e.remarks}</p>
          </div>
        )}
      </div>
    </div>
  )
}
