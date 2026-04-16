import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { clientAPI, usePipeline, travelAPI, employeeAPI, useLeaves } from '../../api/hooks'
import api from '../../api/axios'
import { useQueryClient } from '@tanstack/react-query'
import { PageHeader, Badge, Modal, FormField, formatDate, formatCurrency, Avatar, Spinner } from '../../components/common'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const STAGE_COLORS = {
  inquiry: 'bg-gray-100 text-gray-600',
  proposal_sent: 'bg-blue-50 text-blue-700',
  negotiation: 'bg-amber-50 text-amber-700',
  won: 'bg-green-50 text-green-700',
  lost: 'bg-red-50 text-red-600',
}

export default function BDMDashboard() {
  const navigate  = useNavigate()
  const { user }  = useAuth()
  const qc        = useQueryClient()
  const [showTravel, setShowTravel] = useState(false)
  const [showLeave, setShowLeave]   = useState(false)
  const { register: regT, handleSubmit: hsT, reset: resetT, watch: watchT } = useForm({ defaultValues: { ratePerKm: 5, totalKm: 0, otherExpenses: 0 } })
  const { register: regL, handleSubmit: hsL, reset: resetL } = useForm()

  const { data: clients,  isLoading }  = clientAPI.useList({})
  const { data: pipeline }             = usePipeline()
  const { data: myTravels }            = travelAPI.useList({})
  const { data: allEmployees }         = employeeAPI.useList({ limit: 100 })
  const { data: myLeaves }             = useLeaves({})
  const { data: allClients }           = clientAPI.useList({ limit: 100 })

  const wonClients  = clients?.filter(c => c.pipelineStage === 'won').length  || 0
  const activeLeads = clients?.filter(c => !['won','lost'].includes(c.pipelineStage)).length || 0

  const totalKm       = Number(watchT('totalKm') || 0)
  const ratePerKm     = Number(watchT('ratePerKm') || 5)
  const otherExpenses = Number(watchT('otherExpenses') || 0)
  const travelCost    = totalKm * ratePerKm
  const totalCost     = travelCost + otherExpenses

  const onTravelSubmit = async data => {
    try {
      const emp = allEmployees?.find(e => e.userAccount?.toString() === user._id || e.email === user.email)
      await api.post('/travel', { ...data, employee: emp?._id, totalKm: Number(data.totalKm), ratePerKm: Number(data.ratePerKm), otherExpenses: Number(data.otherExpenses) })
      qc.invalidateQueries(['travels'])
      toast.success('Travel claim submitted!')
      resetT(); setShowTravel(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  const onLeaveSubmit = async data => {
    try {
      const emp = allEmployees?.find(e => e.email === user.email)
      const from = new Date(data.fromDate), to = new Date(data.toDate)
      const days = Math.ceil((to - from) / (1000*60*60*24)) + 1
      await api.post('/hr/leaves', { ...data, days, employee: emp?._id })
      qc.invalidateQueries(['leaves'])
      toast.success('Leave request submitted!')
      resetL(); setShowLeave(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
  }

  return (
    <div>
      <PageHeader
        title={`Hi, ${user?.name?.split(' ')[0]} 👋`}
        subtitle="Your sales pipeline and activity"
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={() => setShowLeave(true)}>+ Apply Leave</button>
            <button className="btn btn-primary" onClick={() => setShowTravel(true)}>+ Log Travel</button>
          </div>
        }
      />

      {/* Stats — NO revenue, only pipeline metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="stat-card">
          <div className="stat-label">Total Clients</div>
          <div className="stat-value">{clients?.length || 0}</div>
          <div className="stat-sub">In CRM</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Leads</div>
          <div className="stat-value text-amber-600">{activeLeads}</div>
          <div className="stat-sub">In pipeline</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Won Clients</div>
          <div className="stat-value text-green-700">{wonClients}</div>
          <div className="stat-sub">Closed deals</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Travel Claims</div>
          <div className="stat-value text-blue-700">{myTravels?.filter(t => t.status === 'pending').length || 0}</div>
          <div className="stat-sub">Pending approval</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Pipeline summary */}
        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">🔀 Pipeline Summary</h2>
            <button onClick={() => navigate('/crm/pipeline')} className="text-xs text-gray-400 hover:text-brand">Full view →</button>
          </div>
          <div className="p-4 space-y-3">
            {pipeline?.map(stage => (
              <div key={stage.stage} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${STAGE_COLORS[stage.stage] || 'bg-gray-100 text-gray-600'}`}>
                    {stage.stage.replace(/_/g,' ')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1">
                    {stage.clients?.slice(0,3).map((c, i) => <Avatar key={c._id} name={c.name} size={6} colorIndex={i} />)}
                  </div>
                  <span className="font-mono font-semibold text-sm">{stage.clients?.length || 0}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 pb-4">
            <button className="btn btn-outline btn-sm w-full justify-center" onClick={() => navigate('/crm/new')}>+ Add New Client</button>
          </div>
        </div>

        {/* Recent clients */}
        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="section-title">🏢 Recent Clients</h2>
            <button onClick={() => navigate('/crm')} className="text-xs text-gray-400 hover:text-brand">All →</button>
          </div>
          {isLoading
            ? <div className="flex justify-center py-8"><Spinner /></div>
            : clients?.slice(0,5).map((c, i) => (
              <div key={c._id} className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 last:border-0 hover:bg-surface-2 cursor-pointer"
                onClick={() => navigate(`/crm/${c._id}`)}>
                <Avatar name={c.name} size={8} colorIndex={i} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{c.name}</div>
                  <div className="text-xs text-gray-400 capitalize">{c.type} · {c.address?.city}</div>
                </div>
                <Badge status={c.pipelineStage} />
              </div>
            ))
          }
        </div>
      </div>

      {/* My Travel Claims */}
      <div className="card mb-6">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="section-title">🚗 My Travel Claims</h2>
          <button className="btn btn-primary btn-sm" onClick={() => setShowTravel(true)}>+ Log Travel</button>
        </div>
        {!myTravels?.length
          ? <p className="text-sm text-gray-400 p-6 text-center">No travel claims yet</p>
          : (
            <table className="w-full">
              <thead className="bg-surface-3">
                <tr>
                  <th className="table-th">Month</th>
                  <th className="table-th">Purpose</th>
                  <th className="table-th">Client</th>
                  <th className="table-th text-right">KMs</th>
                  <th className="table-th text-right">Total</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {myTravels.slice(0,5).map(t => (
                  <tr key={t._id} className="border-b border-gray-100">
                    <td className="table-td font-mono text-xs">{t.month}</td>
                    <td className="table-td text-sm max-w-[160px] truncate">{t.purpose}</td>
                    <td className="table-td text-xs text-gray-500">{t.client?.name || '—'}</td>
                    <td className="table-td text-right font-mono text-sm">{t.totalKm}</td>
                    <td className="table-td text-right font-mono font-semibold text-sm">{formatCurrency(t.totalCost)}</td>
                    <td className="table-td"><Badge status={t.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>

      {/* Travel Modal */}
      <Modal open={showTravel} onClose={() => { setShowTravel(false); resetT() }} title="Log Travel Claim"
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShowTravel(false); resetT() }}>Cancel</button>
          <button className="btn btn-primary" onClick={hsT(onTravelSubmit)}>Submit Claim</button>
        </>}
      >
        <div className="space-y-4">
          <FormField label="Month *">
            <input type="month" className="input" {...regT('month', { required: true })} defaultValue={new Date().toISOString().slice(0,7)} />
          </FormField>
          <FormField label="Purpose of Travel *">
            <input className="input" {...regT('purpose', { required: true })} placeholder="e.g. Client meeting, Site visit" />
          </FormField>
          <FormField label="Client Visited">
            <select className="select" {...regT('client')}>
              <option value="">None</option>
              {allClients?.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Location">
            <input className="input" {...regT('location')} placeholder="City / address" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Total KMs">
              <input type="number" className="input" {...regT('totalKm')} min="0" />
            </FormField>
            <FormField label="Rate / KM (₹)">
              <input type="number" className="input" {...regT('ratePerKm')} step="0.5" />
            </FormField>
          </div>
          <FormField label="Other Expenses (₹)">
            <input type="number" className="input" {...regT('otherExpenses')} placeholder="Tolls, parking..." />
          </FormField>
          <div className="bg-surface-2 rounded-lg p-3 text-sm space-y-1">
            <div className="flex justify-between"><span className="text-gray-500">Travel Cost</span><span className="font-mono">₹{travelCost.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between font-bold"><span>Total Claim</span><span className="font-mono text-green-700">₹{totalCost.toLocaleString('en-IN')}</span></div>
          </div>
          <FormField label="Remarks">
            <textarea className="textarea" {...regT('remarks')} placeholder="Optional notes..." />
          </FormField>
        </div>
      </Modal>

      {/* Leave Modal */}
      <Modal open={showLeave} onClose={() => { setShowLeave(false); resetL() }} title="Apply for Leave"
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShowLeave(false); resetL() }}>Cancel</button>
          <button className="btn btn-primary" onClick={hsL(onLeaveSubmit)}>Submit</button>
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
          <FormField label="Reason">
            <textarea className="textarea" {...regL('reason')} placeholder="Reason for leave..." />
          </FormField>
        </div>
      </Modal>
    </div>
  )
}
