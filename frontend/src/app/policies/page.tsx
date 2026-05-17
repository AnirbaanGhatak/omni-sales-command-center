'use client'

import { useState } from 'react'

const initialPolicies = [
  {
    id: 'p1',
    name: 'CRM Data Integrity',
    type: 'STRUCTURED',
    active: true,
    severity: 'medium',
    triggers: 7,
    desc: 'Rejects leads submitted with personal email domains and no company name. Prevents dirty data from entering the pipeline.',
    tags: ['personal email domain', '→ Reject Lead', '→ Log to Audit'],
    rule: 'IF email_domain IN [gmail, yahoo, hotmail, outlook] AND company_name IS EMPTY THEN reject_lead AND log_audit',
    date: 'May 17, 2026',
    lastTriggered: '2 hours ago',
  },
  {
    id: 'p4',
    name: 'Output Tone Safety',
    type: 'NATURAL',
    active: true,
    severity: 'medium',
    triggers: 3,
    desc: 'Blocks any outreach containing liability language such as guarantee, full refund, or zero risk. Saves as flagged draft and alerts account manager.',
    tags: ['liability language', '→ Flag Draft', '→ Alert Manager'],
    rule: 'IF outreach_content CONTAINS ["guarantee", "100% promise", "full refund", "zero risk"] THEN flag_draft AND notify_account_manager',
    date: 'May 17, 2026',
    lastTriggered: '5 hours ago',
  },
  {
    id: 'p5',
    name: 'Confidence Based Escalation',
    type: 'NATURAL',
    active: true,
    severity: 'high',
    triggers: 5,
    desc: 'Pauses pipeline and routes to Workbench when AI confidence score is below 0.75 or meeting sentiment is highly negative.',
    tags: ['confidence < 0.75', '→ Human Review', '→ Workbench'],
    rule: 'IF confidence_score < 0.75 OR sentiment_score < 0.4 THEN pause_pipeline AND create_workbench_item',
    date: 'May 17, 2026',
    lastTriggered: '1 day ago',
  },
  {
    id: 'p7',
    name: 'High Value Deal Escalation',
    type: 'STRUCTURED',
    active: true,
    severity: 'critical',
    triggers: 12,
    desc: 'Halts all automation when estimated ARR exceeds ₹40L or company is Fortune 500. Routes to Workbench for mandatory AE assignment before any outreach proceeds.',
    tags: ['estimated_arr > 40L', '→ Halt Pipeline', '→ Alert Enterprise Team'],
    rule: 'IF estimated_arr > 4000000 OR is_fortune500 = TRUE THEN halt_all_automation AND create_critical_workbench_item AND alert_enterprise_slack',
    date: 'May 17, 2026',
    lastTriggered: '8 minutes ago',
  },
]

const severityConfig: any = {
  critical: { bg: '#fff0f0', color: '#e53e3e', dot: '#e53e3e' },
  high: { bg: '#fffbeb', color: '#d69e2e', dot: '#d69e2e' },
  medium: { bg: '#e8eaff', color: '#4f46e5', dot: '#38a169' },
  low: { bg: '#f0f2f5', color: '#4a5568', dot: '#38a169' },
}

export default function Policies() {
  const [policies, setPolicies] = useState(initialPolicies)
  const [selectedPolicy, setSelectedPolicy] = useState<any>(null)
  const [editMode, setEditMode] = useState(false)
  const [editDesc, setEditDesc] = useState('')
  const [editRule, setEditRule] = useState('')
  const [saved, setSaved] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [newPolicy, setNewPolicy] = useState({ name: '', desc: '', type: 'NATURAL' })
  const [creating, setCreating] = useState(false)

  const totalTriggers = policies.reduce((s, p) => s + p.triggers, 0)
  const active = policies.filter(p => p.active).length

  const openPolicy = (p: any) => {
    setSelectedPolicy(p)
    setEditMode(false)
    setEditDesc(p.desc)
    setEditRule(p.rule)
    setSaved(false)
  }

  const savePolicy = () => {
    setPolicies(prev => prev.map(p => p.id === selectedPolicy.id
      ? { ...p, desc: editDesc, rule: editRule }
      : p
    ))
    setSelectedPolicy((prev: any) => ({ ...prev, desc: editDesc, rule: editRule }))
    setEditMode(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const togglePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, active: !p.active } : p))
    if (selectedPolicy?.id === id) {
      setSelectedPolicy((prev: any) => ({ ...prev, active: !prev.active }))
    }
  }

  const createPolicy = async () => {
    setCreating(true)
    await new Promise(r => setTimeout(r, 1200))
    const newP = {
      id: 'p' + Date.now(),
      name: newPolicy.name,
      type: newPolicy.type as any,
      active: true,
      severity: 'medium',
      triggers: 0,
      desc: newPolicy.desc,
      tags: ['→ Custom Rule'],
      rule: `IF [condition] THEN [action] — ${newPolicy.desc}`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      lastTriggered: 'Never',
    }
    setPolicies(prev => [...prev, newP])
    setNewPolicy({ name: '', desc: '', type: 'NATURAL' })
    setShowCreate(false)
    setCreating(false)
  }

  return (
    <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 100px)' }}>

      {/* Left panel */}
      <div style={{ width: selectedPolicy ? 340 : '100%', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1a1f36', margin: 0 }}>AI Policies</h1>
            <p style={{ fontSize: 12, color: '#8892a4', marginTop: 4 }}>Business rules enforced before every agent action.</p>
          </div>
          <button onClick={() => setShowCreate(true)} style={{
            background: '#4f46e5', color: '#fff', border: 'none', padding: '7px 14px',
            borderRadius: 7, fontSize: 12, fontWeight: 500, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 5
          }}>
            <i className="ti ti-plus" style={{ fontSize: 13 }} /> Create Policy
          </button>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
          {[
            { label: 'Total', value: policies.length, icon: 'shield', color: '#4f46e5', bg: '#eef0ff' },
            { label: 'Active', value: active, icon: 'check', color: '#38a169', bg: '#e8fff4' },
            { label: 'Structured', value: policies.filter(p => p.type === 'STRUCTURED').length, icon: 'building', color: '#4f46e5', bg: '#eef0ff' },
            { label: 'Triggers Today', value: totalTriggers, icon: 'bolt', color: '#d69e2e', bg: '#fffbeb' },
          ].map((s, i) => (
            <div key={i} style={{ background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <div style={{ width: 22, height: 22, borderRadius: 5, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className={`ti ti-${s.icon}`} style={{ fontSize: 11, color: s.color }} />
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#1a1f36' }}>{s.value}</div>
              </div>
              <div style={{ fontSize: 10, color: '#8892a4' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', border: '0.5px solid #e2e8f0', borderRadius: 8, overflow: 'hidden', width: 'fit-content' }}>
          {['Policies', 'Create with AI', 'Structured Builder', 'Permission Matrix'].map((tab, i) => (
            <div key={tab} style={{
              padding: '6px 12px', fontSize: 11, cursor: 'pointer',
              background: i === 0 ? '#f7f8fa' : '#fff', color: i === 0 ? '#1a1f36' : '#4a5568',
              fontWeight: i === 0 ? 500 : 400, borderRight: i < 3 ? '0.5px solid #e2e8f0' : 'none'
            }}>{tab}</div>
          ))}
        </div>

        {/* Policies list */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {policies.map(p => {
            const sc = severityConfig[p.severity] || severityConfig.medium
            const isSelected = selectedPolicy?.id === p.id
            return (
              <div
                key={p.id}
                onClick={() => openPolicy(p)}
                style={{
                  background: '#fff', border: isSelected ? '1.5px solid #4f46e5' : '0.5px solid #e2e8f0',
                  borderRadius: 10, padding: 14, cursor: 'pointer', transition: 'all 0.15s'
                }}
                onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.borderColor = '#c7d2fe' }}
                onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.borderColor = '#e2e8f0' }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: p.active ? sc.dot : '#e2e8f0', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1f36' }}>{p.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, fontWeight: 600, background: p.type === 'STRUCTURED' ? '#eef0ff' : '#f0e8ff', color: p.type === 'STRUCTURED' ? '#4f46e5' : '#7c3aed' }}>
                      {p.type}
                    </span>
                    <div
                      onClick={e => { e.stopPropagation(); togglePolicy(p.id) }}
                      style={{
                        width: 32, height: 18, borderRadius: 9, background: p.active ? '#4f46e5' : '#e2e8f0',
                        position: 'relative', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0
                      }}
                    >
                      <div style={{
                        width: 14, height: 14, borderRadius: '50%', background: '#fff',
                        position: 'absolute', top: 2, left: p.active ? 16 : 2, transition: 'left 0.2s'
                      }} />
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 11, color: '#8892a4', marginBottom: 8, lineHeight: 1.5 }}>
                  {p.desc.slice(0, 80)}{p.desc.length > 80 ? '...' : ''}
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
                  {p.tags.map(t => (
                    <span key={t} style={{ background: '#f0f2f5', color: '#4a5568', fontSize: 9, padding: '2px 6px', borderRadius: 4 }}>{t}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '0.5px solid #f0f2f5', paddingTop: 8 }}>
                  <span style={{ fontSize: 10, color: '#8892a4' }}>{p.triggers} triggers · Last: {p.lastTriggered}</span>
                  <span style={{ fontSize: 10, color: '#4f46e5', display: 'flex', alignItems: 'center', gap: 2 }}>
                    View <i className="ti ti-chevron-right" style={{ fontSize: 10 }} />
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Right detail panel */}
      {selectedPolicy && (
        <div style={{
          flex: 1, background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 12,
          padding: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#1a1f36' }}>{selectedPolicy.name}</div>
              <div style={{ fontSize: 11, color: '#8892a4', marginTop: 2 }}>
                Created {selectedPolicy.date} · {selectedPolicy.triggers} total triggers
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {saved && (
                <div style={{ fontSize: 12, color: '#38a169', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <i className="ti ti-check" /> Saved
                </div>
              )}
              <button
                onClick={() => setEditMode(!editMode)}
                style={{
                  background: editMode ? '#4f46e5' : '#f0f2f5', color: editMode ? '#fff' : '#4a5568',
                  border: 'none', padding: '6px 12px', borderRadius: 7, fontSize: 12,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5
                }}
              >
                <i className={`ti ti-${editMode ? 'x' : 'edit'}`} style={{ fontSize: 12 }} />
                {editMode ? 'Cancel' : 'Edit'}
              </button>
              <button
                onClick={() => setSelectedPolicy(null)}
                style={{ background: '#f0f2f5', border: 'none', width: 30, height: 30, borderRadius: 7, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <i className="ti ti-x" style={{ fontSize: 14, color: '#4a5568' }} />
              </button>
            </div>
          </div>

          {/* Status badges */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 5, background: selectedPolicy.active ? '#e8fff4' : '#f0f2f5', color: selectedPolicy.active ? '#38a169' : '#8892a4', fontWeight: 500 }}>
              {selectedPolicy.active ? '● Active' : '○ Inactive'}
            </span>
            <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 5, background: selectedPolicy.type === 'STRUCTURED' ? '#eef0ff' : '#f0e8ff', color: selectedPolicy.type === 'STRUCTURED' ? '#4f46e5' : '#7c3aed', fontWeight: 500 }}>
              {selectedPolicy.type}
            </span>
            <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 5, background: severityConfig[selectedPolicy.severity]?.bg, color: severityConfig[selectedPolicy.severity]?.color, fontWeight: 500 }}>
              {selectedPolicy.severity?.toUpperCase()} severity
            </span>
          </div>

          {/* Description */}
          <div>
            <div style={{ fontSize: 11, color: '#8892a4', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>Description</div>
            {editMode ? (
              <textarea
                value={editDesc}
                onChange={e => setEditDesc(e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '10px 12px', border: '0.5px solid #4f46e5', borderRadius: 8, fontSize: 13, outline: 'none', color: '#1a1f36', resize: 'none', boxSizing: 'border-box', lineHeight: 1.5 }}
              />
            ) : (
              <div style={{ fontSize: 13, color: '#4a5568', lineHeight: 1.6, background: '#f9fafb', borderRadius: 8, padding: '10px 12px' }}>
                {selectedPolicy.desc}
              </div>
            )}
          </div>

          {/* Rule */}
          <div>
            <div style={{ fontSize: 11, color: '#8892a4', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>Policy Rule</div>
            {editMode ? (
              <textarea
                value={editRule}
                onChange={e => setEditRule(e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '10px 12px', border: '0.5px solid #4f46e5', borderRadius: 8, fontSize: 12, outline: 'none', color: '#1a1f36', resize: 'none', boxSizing: 'border-box', fontFamily: 'monospace', lineHeight: 1.6, background: '#fafafa' }}
              />
            ) : (
              <div style={{ background: '#1a1f36', borderRadius: 8, padding: '12px 14px', fontFamily: 'monospace', fontSize: 11, color: '#a5f3fc', lineHeight: 1.7 }}>
                {selectedPolicy.rule}
              </div>
            )}
          </div>

          {/* Tags */}
          <div>
            <div style={{ fontSize: 11, color: '#8892a4', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Conditions & Actions</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {selectedPolicy.tags.map((t: string) => (
                <span key={t} style={{ background: '#f0f2f5', color: '#4a5568', fontSize: 11, padding: '4px 10px', borderRadius: 5 }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Trigger history */}
          <div>
            <div style={{ fontSize: 11, color: '#8892a4', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Trigger History</div>
            <div style={{ background: '#f9fafb', borderRadius: 8, padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#1a1f36' }}>{selectedPolicy.triggers}</div>
                <div style={{ fontSize: 11, color: '#8892a4' }}>Total triggers today</div>
              </div>
              <div style={{ marginTop: 10, display: 'flex', gap: 3 }}>
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} style={{
                    flex: 1, height: 24, borderRadius: 3,
                    background: i < Math.min(selectedPolicy.triggers, 12) ? '#4f46e5' : '#e2e8f0',
                    opacity: i < Math.min(selectedPolicy.triggers, 12) ? 0.6 + (i / 12) * 0.4 : 1
                  }} />
                ))}
              </div>
              <div style={{ fontSize: 10, color: '#8892a4', marginTop: 6 }}>Last triggered: {selectedPolicy.lastTriggered}</div>
            </div>
          </div>

          {/* Save button */}
          {editMode && (
            <button onClick={savePolicy} style={{
              background: '#4f46e5', color: '#fff', border: 'none', padding: '10px 0',
              borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer', width: '100%'
            }}>
              Save Changes
            </button>
          )}
        </div>
      )}

      {/* Create policy modal */}
      {showCreate && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, width: 440 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1a1f36', marginBottom: 4 }}>Create New Policy</div>
            <div style={{ fontSize: 12, color: '#8892a4', marginBottom: 16 }}>Define a new business rule for the AI agents to enforce.</div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11, color: '#4a5568', display: 'block', marginBottom: 4 }}>Policy Name</label>
              <input type="text" value={newPolicy.name} onChange={e => setNewPolicy({ ...newPolicy, name: e.target.value })}
                placeholder="e.g. Competitor Mention Alert"
                style={{ width: '100%', padding: '8px 10px', border: '0.5px solid #e2e8f0', borderRadius: 6, fontSize: 13, outline: 'none', color: '#1a1f36', boxSizing: 'border-box' }} />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 11, color: '#4a5568', display: 'block', marginBottom: 4 }}>Type</label>
              <select value={newPolicy.type} onChange={e => setNewPolicy({ ...newPolicy, type: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', border: '0.5px solid #e2e8f0', borderRadius: 6, fontSize: 13, outline: 'none', color: '#1a1f36' }}>
                <option value="NATURAL">Natural Language</option>
                <option value="STRUCTURED">Structured</option>
              </select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, color: '#4a5568', display: 'block', marginBottom: 4 }}>Describe the rule in plain English</label>
              <textarea value={newPolicy.desc} onChange={e => setNewPolicy({ ...newPolicy, desc: e.target.value })}
                placeholder="e.g. If a competitor is mentioned in a meeting transcript, immediately alert the Sales Engineer in Slack..."
                rows={4}
                style={{ width: '100%', padding: '8px 10px', border: '0.5px solid #e2e8f0', borderRadius: 6, fontSize: 13, outline: 'none', color: '#1a1f36', resize: 'none', boxSizing: 'border-box' }} />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowCreate(false)} style={{ flex: 1, padding: '9px 0', border: '0.5px solid #e2e8f0', borderRadius: 7, fontSize: 13, cursor: 'pointer', background: '#fff', color: '#4a5568' }}>Cancel</button>
              <button onClick={createPolicy} disabled={creating || !newPolicy.name} style={{ flex: 1, padding: '9px 0', background: '#4f46e5', border: 'none', borderRadius: 7, fontSize: 13, fontWeight: 500, cursor: 'pointer', color: '#fff', opacity: creating || !newPolicy.name ? 0.7 : 1 }}>
                {creating ? 'Creating with AI...' : 'Create Policy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}