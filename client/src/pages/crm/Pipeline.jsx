import React from 'react'
import { useNavigate } from 'react-router-dom'
import { usePipeline, useUpdateStage } from '../../api/hooks'
import { PageHeader, Spinner, Avatar } from '../../components/common'

const STAGES = [
  { key: 'inquiry',       label: 'Inquiry',       color: 'bg-gray-100 border-gray-200',    dot: 'bg-gray-400' },
  { key: 'proposal_sent', label: 'Proposal Sent', color: 'bg-blue-50  border-blue-200',    dot: 'bg-blue-500' },
  { key: 'negotiation',   label: 'Negotiation',   color: 'bg-amber-50 border-amber-200',   dot: 'bg-amber-500' },
  { key: 'won',           label: 'Won ✓',          color: 'bg-green-50 border-green-200',   dot: 'bg-green-500' },
  { key: 'lost',          label: 'Lost',           color: 'bg-red-50   border-red-200',     dot: 'bg-red-400' },
]

export default function Pipeline() {
  const navigate = useNavigate()
  const { data: pipeline, isLoading } = usePipeline()
  const updateStage = useUpdateStage()

  const handleDrop = (e, stage) => {
    const { clientId } = JSON.parse(e.dataTransfer.getData('text/plain'))
    updateStage.mutate({ id: clientId, stage })
  }

  if (isLoading) return <div className="flex justify-center py-16"><Spinner /></div>

  return (
    <div>
      <PageHeader title="Sales Pipeline"
        subtitle="Drag cards to move clients through stages"
        actions={<button className="btn btn-outline" onClick={() => navigate('/crm')}>← List View</button>}
      />
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGES.map(stage => {
          const col = pipeline?.find(p => p.stage === stage.key)
          const clients = col?.clients || []
          return (
            <div key={stage.key}
              className={`min-w-[220px] flex-shrink-0 rounded-xl border-2 ${stage.color} p-3`}
              onDragOver={e => e.preventDefault()}
              onDrop={e => handleDrop(e, stage.key)}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-2 h-2 rounded-full ${stage.dot}`} />
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">{stage.label}</span>
                <span className="ml-auto text-xs font-mono bg-white rounded-full px-2 py-0.5 text-gray-500">{clients.length}</span>
              </div>
              <div className="space-y-2">
                {clients.map((c, i) => {
                  const primary = c.contacts?.find(ct => ct.isPrimary) || c.contacts?.[0]
                  return (
                    <div key={c._id}
                      draggable
                      onDragStart={e => e.dataTransfer.setData('text/plain', JSON.stringify({ clientId: c._id }))}
                      onClick={() => navigate(`/crm/${c._id}`)}
                      className="bg-white rounded-lg p-3 shadow-sm border border-white/80 cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Avatar name={c.name} size={6} colorIndex={i} />
                        <span className="text-xs font-semibold text-gray-800 truncate">{c.name}</span>
                      </div>
                      {primary && <div className="text-xs text-gray-400 truncate">{primary.name}</div>}
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded capitalize">{c.type}</span>
                      </div>
                    </div>
                  )
                })}
                {!clients.length && (
                  <div className="text-xs text-gray-400 text-center py-4 border-2 border-dashed border-gray-200 rounded-lg">
                    Drop here
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
