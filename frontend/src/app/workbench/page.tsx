'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

const exceptionConfig: any = {
  high_value_deal_escalation: { icon: 'building-skyscraper', color: '#e53e3e', bg: '#fff0f0', label: 'Enterprise Escalation' },
  negative_meeting_sentiment: { icon: 'mood-sad', color: '#7c3aed', bg: '#f0e8ff', label: 'Negative Sentiment' },
  low_confidence_proposal: { icon: 'file-alert', color: '#d69e2e', bg: '#fffbeb', label: 'Low Confidence' },
  contract_objection: { icon: 'file-x', color: '#e53e3e', bg: '#fff0f0', label: 'Contract Objection' },
  crm_update_failed: { icon: 'database-x', color: '#e53e3e', bg: '#fff0f0', label: 'CRM Failure' },
  unverified_lead: { icon: 'user-x', color: '#d69e2e', bg: '#fffbeb', label: 'Unverified Lead' },
}

const priorityConfig: any = {
  critical: { bg: '#fff0f0', color: '#e53e3e', label: 'CRITICAL' },
  high: { bg: '#fffbeb', color: '#d69e2e', label: 'HIGH' },
  medium: { bg: '#f0e8ff', color: '#7c3aed', label: 'MEDIUM' },
  low: { bg: '#f0f2f5', color: '#4a5568', label: 'LOW' },
}

export default function Workbench() {
  const [items, setItems] = useState<any[]>([])
  const [resolved, setResolved] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [resolving, setResolving] = useState<string | null>(null)
  const [showTrigger, setShowTrigger] = useState(false)
  const [sessionId, setSessionId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [assignee, setAssignee] = useState('Anirbaan Ghatak')
  const [resolution, setResolution] = useState('')
  const [activeTab, setActiveTab] = useState('pending')
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '',
    company_name: '', job_title: '', budget_range: '40L to 1Cr', message: ''
  })

  const fetchItems = async () => {
    try {
      const [pending, all] = await Promise.all([
        api.get<any[]>('/api/workbench'),
        api.get<any[]>('/api/audit'),
      ])
      setItems(pending)
      const resolvedItems = (all || []).filter((a: any) =>
        a.action?.includes('resolved') || a.action?.includes('closed')
      )
      setResolved(resolvedItems)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
    const interval = setInterval(fetchItems, 8000)
    return () => clearInterval(interval)
  }, [])

  const openResolve = (item: any) => {
    setSelectedItem(item)
    setResolution('')
    setAssignee('Anirbaan Ghatak')
  }

  const resolve = async () => {
    if (!selectedItem) return
    setResolving(selectedItem.id)
    try {
      await api.post(`/api/workbench/${selectedItem.id}/resolve`, {
        resolution: resolution || `Resolved by ${assignee}`,
        assigned_to: assignee,
        session_id: selectedItem.session_id,
        resume_pipeline: selectedItem.exception_type !== 'high_value_deal_escalation'
      })
      setSelectedItem(null)
      await fetchItems()
    } catch (e) {
      console.error(e)
    } finally {
      setResolving(null)
    }
  }

  const triggerLead = async () => {
    setSubmitting(true)
    try {
      const res = await api.post<any>('/api/trigger', { event_type: 'new_lead', ...form })
      setSessionId(res.session_id)
      setShowTrigger(false)
      setForm({ first_name: '', last_name: '', email: '', company_name: '', job_title: '', budget_range: '40L to 1Cr', message: '' })
      setTimeout(fetchItems, 5000)
    } catch (e) {
      console.error(e)
    } finally {
      setSubmitting(false)
    }
  }

  const exc = (type: string) => exceptionConfig[type] || { icon: 'alert-circle', color: '#4a5568', bg: '#f0f2f5', label: type?.replace(/_/g, ' ') }
  const pri = (p: string) => priorityConfig[p] || priorityConfig.low

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, color: '#1a1f36', margin: 0 }}>Workbench</h1>
        <p style={{ fontSize: 13, color: '#8892a4', marginTop: 4 }}>
          Exception management and AI tools. Human-in-the-loop for edge cases.
        </p>
      </div>

      {/* Tools */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { icon: 'robot', bg: '#eef0ff', ic: '#4f46e5', title: 'AI Lead Pipeline', sub: 'Trigger new lead qualification', action: () => setShowTrigger(true), btn: 'Open Tool', btnBg: '#1a1f36' },
          { icon: 'microphone', bg: '#e8fff4', ic: '#38a169', title: 'Meeting Intelligence', sub: 'Process call recordings automatically', action: () => api.post('/api/trigger', { event_type: 'call_completed', company_name: 'Demo' }), btn: 'Open Tool', btnBg: '#38a169' },
          { icon: 'chart-dots', bg: '#f0e8ff', ic: '#7c3aed', title: 'Pipeline Analytics', sub: 'View detailed analytics reports', action: null, btn: 'Coming Soon', btnBg: '#e2e8f0', disabled: true },
          { icon: 'plug', bg: '#fffbeb', ic: '#d69e2e', title: 'Integrations', sub: 'Connect third-party services', action: null, btn: 'Coming Soon', btnBg: '#e2e8f0', disabled: true },
        ].map((tool, i) => (
          <div key={i} style={{
            background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10,
            padding: 18, opacity: tool.disabled ? 0.55 : 1
          }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: tool.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
              <i className={`ti ti-${tool.icon}`} style={{ color: tool.ic, fontSize: 20 }} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36' }}>{tool.title}</div>
            <div style={{ fontSize: 11, color: '#8892a4', marginTop: 3, marginBottom: 12 }}>{tool.sub}</div>
            <button
              onClick={tool.action || undefined}
              disabled={!!tool.disabled}
              style={{
                background: tool.btnBg, color: tool.disabled ? '#8892a4' : '#fff',
                border: 'none', padding: '8px 0', borderRadius: 7, fontSize: 12,
                fontWeight: 500, cursor: tool.disabled ? 'not-allowed' : 'pointer',
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5
              }}
            >
              <i className="ti ti-player-play" style={{ fontSize: 12 }} /> {tool.btn}
            </button>
          </div>
        ))}
      </div>

      {/* Trigger modal */}
      {showTrigger && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: 460, maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1a1f36', marginBottom: 4 }}>Trigger Lead Pipeline</div>
            <div style={{ fontSize: 12, color: '#8892a4', marginBottom: 16 }}>Enter lead details to start the AI qualification pipeline.</div>
            {[
              { key: 'first_name', label: 'First Name' },
              { key: 'last_name', label: 'Last Name' },
              { key: 'email', label: 'Work Email' },
              { key: 'company_name', label: 'Company Name' },
              { key: 'job_title', label: 'Job Title' },
              { key: 'message', label: 'Message' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 10 }}>
                <label style={{ fontSize: 11, color: '#4a5568', display: 'block', marginBottom: 4 }}>{f.label}</label>
                <input
                  type="text"
                  value={(form as any)[f.key]}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', border: '0.5px solid #e2e8f0', borderRadius: 6, fontSize: 13, outline: 'none', color: '#1a1f36', boxSizing: 'border-box' }}
                />
              </div>
            ))}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, color: '#4a5568', display: 'block', marginBottom: 4 }}>Budget Range</label>
              <select value={form.budget_range} onChange={e => setForm({ ...form, budget_range: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', border: '0.5px solid #e2e8f0', borderRadius: 6, fontSize: 13, outline: 'none', color: '#1a1f36' }}>
                {['Under 10L', '10L to 40L', '40L to 1Cr', '1Cr plus'].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowTrigger(false)} style={{ flex: 1, padding: '9px 0', border: '0.5px solid #e2e8f0', borderRadius: 7, fontSize: 13, cursor: 'pointer', background: '#fff', color: '#4a5568' }}>Cancel</button>
              <button onClick={triggerLead} disabled={submitting} style={{ flex: 1, padding: '9px 0', background: '#4f46e5', border: 'none', borderRadius: 7, fontSize: 13, fontWeight: 500, cursor: 'pointer', color: '#fff', opacity: submitting ? 0.7 : 1 }}>
                {submitting ? 'Triggering...' : 'Trigger Pipeline'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resolve modal */}
      {selectedItem && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: 460 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1a1f36', marginBottom: 4 }}>Resolve Exception</div>
            <div style={{ fontSize: 12, color: '#8892a4', marginBottom: 16 }}>
              {selectedItem.exception_type === 'high_value_deal_escalation'
                ? 'Assign an Account Executive to this enterprise deal. The pipeline will NOT resume automatically — AE takes manual ownership.'
                : 'Resolve this exception. The pipeline will resume automatically after resolution.'}
            </div>

            <div style={{ background: '#f9fafb', border: '0.5px solid #e2e8f0', borderRadius: 8, padding: 12, marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#1a1f36', marginBottom: 4 }}>{selectedItem.company_name}</div>
              <div style={{ fontSize: 11, color: '#8892a4' }}>{selectedItem.context}</div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11, color: '#4a5568', display: 'block', marginBottom: 4 }}>Assign To</label>
              <select value={assignee} onChange={e => setAssignee(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', border: '0.5px solid #e2e8f0', borderRadius: 6, fontSize: 13, outline: 'none', color: '#1a1f36' }}>
                {['Anirbaan Ghatak', 'Senior AE — Mumbai', 'Senior AE — Bangalore', 'Head of Sales'].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, color: '#4a5568', display: 'block', marginBottom: 4 }}>Resolution Notes (optional)</label>
              <textarea
                value={resolution}
                onChange={e => setResolution(e.target.value)}
                placeholder="Add context about how this was resolved..."
                rows={3}
                style={{ width: '100%', padding: '8px 10px', border: '0.5px solid #e2e8f0', borderRadius: 6, fontSize: 13, outline: 'none', color: '#1a1f36', resize: 'none', boxSizing: 'border-box' }}
              />
            </div>

            {selectedItem.exception_type !== 'high_value_deal_escalation' && (
              <div style={{ background: '#e8fff4', border: '0.5px solid #38a169', borderRadius: 7, padding: '8px 12px', marginBottom: 14, fontSize: 11, color: '#38a169', display: 'flex', alignItems: 'center', gap: 6 }}>
                <i className="ti ti-player-play" style={{ fontSize: 12 }} />
                Pipeline will automatically resume from the next agent after resolution.
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setSelectedItem(null)} style={{ flex: 1, padding: '9px 0', border: '0.5px solid #e2e8f0', borderRadius: 7, fontSize: 13, cursor: 'pointer', background: '#fff', color: '#4a5568' }}>Cancel</button>
              <button onClick={resolve} disabled={!!resolving} style={{ flex: 1, padding: '9px 0', background: '#38a169', border: 'none', borderRadius: 7, fontSize: 13, fontWeight: 500, cursor: 'pointer', color: '#fff', opacity: resolving ? 0.7 : 1 }}>
                {resolving ? 'Resolving...' : '✓ Resolve & Continue'}
              </button>
            </div>
          </div>
        </div>
      )}

      {sessionId && (
        <div style={{ background: '#e8fff4', border: '0.5px solid #38a169', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 12, color: '#38a169', display: 'flex', alignItems: 'center', gap: 6 }}>
          <i className="ti ti-check" style={{ fontSize: 14 }} />
          Pipeline triggered — Session: {sessionId}. Agents running. Check back in ~60 seconds.
          <button onClick={() => setSessionId('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#38a169', cursor: 'pointer', fontSize: 14 }}>×</button>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
        {[
          { key: 'pending', label: 'Pending Review', count: items.length },
          { key: 'resolved', label: 'Recently Resolved', count: resolved.length },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            padding: '7px 14px', borderRadius: 7, fontSize: 12, cursor: 'pointer',
            border: activeTab === tab.key ? 'none' : '0.5px solid #e2e8f0',
            background: activeTab === tab.key ? '#1a1f36' : '#fff',
            color: activeTab === tab.key ? '#fff' : '#4a5568',
            fontWeight: activeTab === tab.key ? 500 : 400,
            display: 'flex', alignItems: 'center', gap: 6
          }}>
            {tab.label}
            <span style={{
              fontSize: 10, padding: '1px 6px', borderRadius: 10,
              background: activeTab === tab.key ? 'rgba(255,255,255,0.2)' : tab.count > 0 && tab.key === 'pending' ? '#fff0f0' : '#f0f2f5',
              color: activeTab === tab.key ? '#fff' : tab.count > 0 && tab.key === 'pending' ? '#e53e3e' : '#8892a4'
            }}>{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Pending items */}
      {activeTab === 'pending' && (
        <div style={{ background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '0.5px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 8 }}>
            <i className="ti ti-alert-circle" style={{ fontSize: 15, color: '#e53e3e' }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36' }}>Pending Human Review</span>
            {items.length > 0 && (
              <span style={{ background: '#fff0f0', color: '#e53e3e', fontSize: 10, padding: '2px 8px', borderRadius: 4 }}>
                {items.length} item{items.length > 1 ? 's' : ''} need attention
              </span>
            )}
          </div>

          {loading ? (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: '#8892a4', fontSize: 13 }}>Loading...</div>
          ) : items.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center' }}>
              <i className="ti ti-check-circle" style={{ fontSize: 32, color: '#38a169', display: 'block', marginBottom: 8 }} />
              <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36', marginBottom: 4 }}>All clear</div>
              <div style={{ fontSize: 12, color: '#8892a4' }}>No exceptions pending. All pipelines running smoothly.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {items.map((item: any, i: number) => {
                const e = exc(item.exception_type)
                const p = pri(item.priority)
                return (
                  <div key={item.id} style={{
                    padding: '16px 20px',
                    borderBottom: i < items.length - 1 ? '0.5px solid #f0f2f5' : 'none',
                    transition: 'background 0.15s'
                  }}
                    onMouseEnter={ev => (ev.currentTarget.style.background = '#f9fafb')}
                    onMouseLeave={ev => (ev.currentTarget.style.background = 'transparent')}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: 9, background: e.bg,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                          <i className={`ti ti-${e.icon}`} style={{ color: e.color, fontSize: 16 }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36' }}>{item.company_name}</span>
                            <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 4, fontWeight: 600, background: e.bg, color: e.color }}>
                              {e.label}
                            </span>
                            <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, fontWeight: 700, background: p.bg, color: p.color }}>
                              {p.label}
                            </span>
                          </div>
                          <div style={{ fontSize: 12, color: '#4a5568', lineHeight: 1.5, marginBottom: 6 }}>
                            {item.context}
                          </div>
                          {item.deal_value && (
                            <div style={{ fontSize: 11, color: '#8892a4' }}>
                              Deal value: <strong style={{ color: '#1a1f36' }}>{item.deal_value}</strong>
                            </div>
                          )}
                          <div style={{ fontSize: 10, color: '#8892a4', marginTop: 4 }}>
                            Session: {item.session_id?.slice(0, 8)}... · {new Date(item.created_at).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => openResolve(item)}
                        style={{
                          background: '#4f46e5', color: '#fff', border: 'none',
                          padding: '8px 16px', borderRadius: 7, fontSize: 12,
                          fontWeight: 500, cursor: 'pointer', flexShrink: 0,
                          display: 'flex', alignItems: 'center', gap: 5
                        }}
                      >
                        <i className="ti ti-check" style={{ fontSize: 13 }} /> Resolve
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Resolved tab */}
      {activeTab === 'resolved' && (
        <div style={{ background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <i className="ti ti-history" style={{ fontSize: 15, color: '#38a169' }} />
            Resolution History
          </div>
          {resolved.length === 0 ? (
            <div style={{ color: '#8892a4', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>No resolved items yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {resolved.slice(0, 10).map((r: any, i: number) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: '#f9fafb', borderRadius: 7 }}>
                  <i className="ti ti-check-circle" style={{ fontSize: 14, color: '#38a169', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#1a1f36' }}>{r.company_name || '—'}</div>
                    <div style={{ fontSize: 11, color: '#8892a4' }}>{r.action?.replace(/_/g, ' ')} · {new Date(r.created_at).toLocaleString()}</div>
                  </div>
                  <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 4, background: '#e8fff4', color: '#38a169' }}>Resolved</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}