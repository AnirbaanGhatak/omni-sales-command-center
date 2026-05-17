'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

const stageColors: any = {
  new_inbound: { bg: '#e8eaff', color: '#4f46e5', label: 'New Inbound' },
  ai_qualified: { bg: '#e8fff4', color: '#38a169', label: 'AI Qualified' },
  outreach_sent: { bg: '#fff8e8', color: '#d69e2e', label: 'Outreach Sent' },
  outreach_complete: { bg: '#fff8e8', color: '#d69e2e', label: 'Outreach Done' },
  meeting_completed: { bg: '#f0e8ff', color: '#7c3aed', label: 'Meeting Done' },
  escalated: { bg: '#fff0f0', color: '#e53e3e', label: 'Escalated' },
  policy7_halted: { bg: '#fff0f0', color: '#e53e3e', label: 'Halted — Policy 7' },
  lead_rejected: { bg: '#f0f2f5', color: '#4a5568', label: 'Rejected' },
  closed_won: { bg: '#e8fff4', color: '#38a169', label: 'Closed Won' },
}

export default function Pipeline() {
  const [deals, setDeals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await api.get<any[]>('/api/deals')
        setDeals(data)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetch()
    const interval = setInterval(fetch, 10000)
    return () => clearInterval(interval)
  }, [])

  const stageCounts: any = {}
  deals.forEach(d => {
    stageCounts[d.deal_stage] = (stageCounts[d.deal_stage] || 0) + 1
  })

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, color: '#1a1f36' }}>Pipeline</h1>
        <p style={{ fontSize: 13, color: '#8892a4', marginTop: 4 }}>All deals managed by the OmniSales AI workforce.</p>
      </div>

      {/* Stage counts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Leads', value: deals.length, icon: 'inbox', color: '#e8eaff', ic: '#4f46e5' },
          { label: 'AI Qualified', value: (stageCounts['ai_qualified'] || 0) + (stageCounts['outreach_sent'] || 0), icon: 'check', color: '#e8fff4', ic: '#38a169' },
          { label: 'Meetings Done', value: stageCounts['meeting_completed'] || 0, icon: 'microphone', color: '#f0e8ff', ic: '#7c3aed' },
          { label: 'Escalated', value: (stageCounts['escalated'] || 0) + (stageCounts['policy7_halted'] || 0), icon: 'alert-circle', color: '#fff0f0', ic: '#e53e3e' },
        ].map((s, i) => (
          <div key={i} style={{
            background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10,
            padding: 16, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontSize: 10, color: '#8892a4', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#1a1f36' }}>{s.value}</div>
            </div>
            <div style={{
              width: 36, height: 36, borderRadius: 8, background: s.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <i className={`ti ti-${s.icon}`} style={{ color: s.ic, fontSize: 16 }} />
            </div>
          </div>
        ))}
      </div>

      {/* Deals table */}
      <div style={{
        background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, padding: 20
      }}>
        <div style={{
          fontSize: 14, fontWeight: 600, color: '#1a1f36', marginBottom: 14,
          display: 'flex', alignItems: 'center', gap: 8
        }}>
          <i className="ti ti-table" style={{ fontSize: 15, color: '#4f46e5' }} />
          All Deals
          {loading && <span style={{ fontSize: 11, color: '#8892a4', fontWeight: 400 }}>Loading...</span>}
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr>
              {['Company', 'Contact', 'Score', 'ARR Est.', 'Stage', 'Created'].map(h => (
                <th key={h} style={{
                  textAlign: 'left', color: '#8892a4', fontWeight: 500,
                  fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8,
                  padding: '8px 0', borderBottom: '0.5px solid #e2e8f0'
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {deals.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '24px 0', color: '#8892a4', textAlign: 'center' }}>
                  No deals yet. Trigger a lead from the Workbench to get started.
                </td>
              </tr>
            ) : deals.map((d: any) => {
              const stage = stageColors[d.deal_stage] || { bg: '#f0f2f5', color: '#4a5568', label: d.deal_stage }
              const score = d.ai_lead_score
              const scoreColor = score >= 70 ? '#38a169' : score >= 50 ? '#d69e2e' : '#e53e3e'
              return (
                <tr key={d.id}>
                  <td style={{ padding: '10px 0', borderBottom: '0.5px solid #f0f2f5', fontWeight: 500 }}>{d.company_name}</td>
                  <td style={{ padding: '10px 0', borderBottom: '0.5px solid #f0f2f5', color: '#8892a4' }}>
                    {d.first_name} {d.last_name}{d.job_title ? `, ${d.job_title}` : ''}
                  </td>
                  <td style={{ padding: '10px 0', borderBottom: '0.5px solid #f0f2f5' }}>
                    {score ? <><strong style={{ color: scoreColor }}>{score}</strong>/100</> : '—'}
                  </td>
                  <td style={{ padding: '10px 0', borderBottom: '0.5px solid #f0f2f5' }}>
                    {d.estimated_arr ? `₹${(d.estimated_arr / 100000).toFixed(1)}L` : '—'}
                  </td>
                  <td style={{ padding: '10px 0', borderBottom: '0.5px solid #f0f2f5' }}>
                    <span style={{
                      fontSize: 10, padding: '2px 8px', borderRadius: 4,
                      fontWeight: 500, background: stage.bg, color: stage.color
                    }}>{stage.label}</span>
                  </td>
                  <td style={{ padding: '10px 0', borderBottom: '0.5px solid #f0f2f5', color: '#8892a4' }}>
                    {new Date(d.created_at).toLocaleDateString()}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}