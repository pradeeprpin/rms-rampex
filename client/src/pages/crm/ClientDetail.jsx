import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { clientAPI, useAddInteraction, useUpdateStage } from '../../api/hooks'
import { PageHeader, Badge, Modal, FormField, formatDate, Spinner, Avatar } from '../../components/common'
import { useAuth } from '../../context/AuthContext'
import { Plus, Phone, Mail, MapPin, Building } from 'lucide-react'

export default function ClientDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tab, setTab]               = useState('overview')
  const [showInteraction, setShow]  = useState(false)
  const { data: client, isLoading } = clientAPI.useOne(id)
  const addInteraction  = useAddInteraction()
  const updateStage     = useUpdateStage()
  const { register, handleSubmit, reset } = useForm()

  const onInteraction = async data => {
    await addInteraction.mutateAsync({ clientId: id, data })
    reset(); setShow(false)
  }

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>
  if (!client) return <div className="text-center py-16 text-gray-400">Client not found</div>

  const primary = client.contacts?.find(c => c.isPrimary) || client.contacts?.[0]

  return (
    <div>
      <PageHeader
        title={client.name}
        subtitle={`${client.type} · ${client.address?.city || ''}`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={() => navigate('/crm')}>← Back</button>
            {['admin','bdm','hr'].includes(user?.role) &&
              <button className="btn btn-primary" onClick={() => navigate(`/crm/${id}/edit`)}>Edit</button>}
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-6">
        {/* Left panel */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-4">
              <Avatar name={client.name} size={12} colorIndex={0} />
              <div>
                <div className="font-semibold">{client.name}</div>
                <span className="badge badge-gray capitalize text-xs">{client.type}</span>
              </div>
            </div>
            {client.address?.city && (
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                <MapPin size={12}/>{client.address.city}, {client.address.state}
              </div>
            )}
            {client.gstNumber && (
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                <Building size={12}/>GST: {client.gstNumber}
              </div>
            )}
            <div className="border-t border-gray-100 pt-3 mt-3">
              <div className="text-xs text-gray-400 font-mono mb-2 uppercase tracking-wide">Pipeline Stage</div>
              <select className="select text-xs py-1.5"
                value={client.pipelineStage}
                onChange={e => updateStage.mutate({ id, stage: e.target.value })}
                disabled={!['admin','bdm'].includes(user?.role)}
              >
                {['inquiry','proposal_sent','negotiation','won','lost'].map(s =>
                  <option key={s} value={s}>{s.replace(/_/g,' ')}</option>
                )}
              </select>
            </div>
          </div>

          {primary && (
            <div className="card p-4">
              <div className="text-xs text-gray-400 font-mono uppercase tracking-wide mb-3">Primary Contact</div>
              <div className="font-semibold text-sm">{primary.name}</div>
              <div className="text-xs text-gray-500 mb-3">{primary.designation}</div>
              {primary.email && <div className="flex items-center gap-2 text-xs text-gray-500 mb-1"><Mail size={11}/>{primary.email}</div>}
              {primary.phone && <div className="flex items-center gap-2 text-xs text-gray-500"><Phone size={11}/>{primary.phone}</div>}
            </div>
          )}
        </div>

        {/* Right panel with tabs */}
        <div className="col-span-2">
          <div className="flex gap-0 border-b border-gray-200 mb-5">
            {['overview','interactions'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-all capitalize
                  ${tab === t ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-brand'}`}>
                {t}
              </button>
            ))}
          </div>

          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="card p-5">
                <h3 className="section-title mb-4">All Contacts ({client.contacts?.length || 0})</h3>
                <div className="space-y-3">
                  {client.contacts?.map((c, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-surface-2 rounded-lg">
                      <Avatar name={c.name} size={8} colorIndex={i+1} />
                      <div>
                        <div className="text-sm font-medium flex items-center gap-2">
                          {c.name}
                          {c.isPrimary && <span className="badge badge-green text-xs">Primary</span>}
                        </div>
                        <div className="text-xs text-gray-500">{c.designation}</div>
                        <div className="text-xs text-gray-400 mt-1">{c.email} · {c.phone}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {client.notes && (
                <div className="card p-5">
                  <h3 className="section-title mb-2">Notes</h3>
                  <p className="text-sm text-gray-600">{client.notes}</p>
                </div>
              )}
            </div>
          )}

          {tab === 'interactions' && (
            <div>
              <div className="flex justify-end mb-4">
                <button className="btn btn-primary btn-sm" onClick={() => setShow(true)}><Plus size={14}/>Log Interaction</button>
              </div>
              {!client.interactions?.length ? (
                <div className="card p-10 text-center text-gray-400">
                  <div className="text-3xl mb-2">💬</div>
                  <p className="text-sm">No interactions logged yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {[...client.interactions].reverse().map((int, i) => (
                    <div key={i} className="card p-4 flex gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs shrink-0 ${
                        int.type==='call'?'bg-accent-green':int.type==='meeting'?'bg-accent-blue':int.type==='email'?'bg-accent-amber':'bg-gray-400'}`}>
                        {int.type==='call'?'📞':int.type==='meeting'?'🤝':int.type==='email'?'✉️':'📝'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold capitalize text-gray-700">{int.type}</span>
                          <span className="text-xs text-gray-400">{formatDate(int.date)}</span>
                        </div>
                        <p className="text-sm text-gray-600">{int.notes}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal open={showInteraction} onClose={() => { setShow(false); reset() }} title="Log Interaction"
        footer={<>
          <button className="btn btn-outline" onClick={() => { setShow(false); reset() }}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit(onInteraction)} disabled={addInteraction.isPending}>
            {addInteraction.isPending ? 'Saving...' : 'Log'}
          </button>
        </>}
      >
        <div className="space-y-4">
          <FormField label="Type">
            <select className="select" {...register('type')}>
              <option value="call">Call</option>
              <option value="meeting">Meeting</option>
              <option value="email">Email</option>
              <option value="other">Other</option>
            </select>
          </FormField>
          <FormField label="Date">
            <input type="date" className="input" {...register('date')} />
          </FormField>
          <FormField label="Notes">
            <textarea className="textarea" {...register('notes')} placeholder="What was discussed?" />
          </FormField>
        </div>
      </Modal>
    </div>
  )
}
