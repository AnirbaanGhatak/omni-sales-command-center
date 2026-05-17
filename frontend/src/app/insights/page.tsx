'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

const impactConfig: any = {
  critical: { bg: '#fff0f0', border: '#fca5a5', icon: 'alert-circle', iconColor: '#e53e3e', badge: '#fff0f0', badgeText: '#e53e3e' },
  high: { bg: '#fffbeb', border: '#fcd34d', icon: 'alert-triangle', iconColor: '#d69e2e', badge: '#fffbeb', badgeText: '#92400e' },
  medium: { bg: '#f0f9ff', border: '#bae6fd', icon: 'info-circle', iconColor: '#3182ce', badge: '#e8eaff', badgeText: '#4f46e5' },
  low: { bg: '#f0fdf4', border: '#86efac', icon: 'check-circle', iconColor: '#38a169', badge: '#e8fff4', badgeText: '#38a169' },
  positive: { bg: '#f0fdf4', border: '#86efac', icon: 'trophy', iconColor: '#38a169', badge: '#e8fff4', badgeText: '#38a169' },
}

export default function Insights() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [runningAnalysis, setRunningAnalysis] = useState(false)

  const fetchInsights = async () => {
    try {
      const d = await api.get<any>('/api/insights')
      setData(d)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInsights()
  }, [])

  const runAnalysis = async () => {
    setRunningAnalysis(true)
    setLoading(true)
    await new Promise(r => setTimeout(r, 1500))
    await fetchInsights()
    setRunningAnalysis(false)
  }

  const insights = data?.insights || []
  const summary = data?.summary || {}

  const filtered = activeTab === 'all' ? insights :
    activeTab === 'warnings' ? insights.filter((i: any) => i.type === 'warning') :
    activeTab === 'actions' ? insights.filter((i: any) => i.impact === 'critical' || i.impact === 'high') :
    insights.filter((i: any) => i.type === 'info')

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: '#1a1f36', margin: 0 }}>AI Insights</h1>
          <p style={{ fontSize: 13, color: '#8892a4', marginTop: 4 }}>
            AI-powered analysis of your live pipeline data. Generated from real Supabase metrics.
          </p>
        </div>
        <button
          onClick={runAnalysis}
          disabled={runningAnalysis}
          style={{
            background: '#4f46e5', color: '#fff', border: 'none', padding: '8px 16px',
            borderRadius: 7, fontSize: 13, fontWeight: 500, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6, opacity: runningAnalysis ? 0.7 : 1
          }}
        >
          <i className={`ti ti-${runningAnalysis ? 'loader' : 'refresh'}`} style={{ fontSize: 14 }} />
          {runningAnalysis ? 'Analysing...' : 'Run Analysis'}
        </button>
      </div>

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Insights', value: summary.total ?? 0, icon: 'sparkles', bg: '#eef0ff', ic: '#4f46e5' },
          { label: 'Critical', value: summary.critical ?? 0, icon: 'alert-circle', bg: '#fff0f0', ic: '#e53e3e' },
          { label: 'Warnings', value: summary.warnings ?? 0, icon: 'alert-triangle', bg: '#fffbeb', ic: '#d69e2e' },
          { label: 'Recommendations', value: summary.recommendations ?? 0, icon: 'bulb', bg: '#e8fff4', ic: '#38a169' },
        ].map((s, i) => (
          <div key={i} style={{
            background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 9,
            padding: 14, display: 'flex', alignItems: 'center', gap: 12
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', background: s.bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <i className={`ti ti-${s.icon}`} style={{ color: s.ic, fontSize: 16 }} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#1a1f36' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: '#8892a4' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {[
          { key: 'all', label: 'All Insights', count: insights.length },
          { key: 'warnings', label: 'Warnings', count: insights.filter((i: any) => i.type === 'warning').length },
          { key: 'actions', label: 'Action Required', count: insights.filter((i: any) => i.impact === 'critical' || i.impact === 'high').length },
          { key: 'info', label: 'Informational', count: insights.filter((i: any) => i.type === 'info').length },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '7px 14px', borderRadius: 7, fontSize: 12, cursor: 'pointer',
              border: activeTab === tab.key ? 'none' : '0.5px solid #e2e8f0',
              background: activeTab === tab.key ? '#1a1f36' : '#fff',
              color: activeTab === tab.key ? '#fff' : '#4a5568',
              fontWeight: activeTab === tab.key ? 500 : 400,
              display: 'flex', alignItems: 'center', gap: 6
            }}
          >
            {tab.label}
            <span style={{
              fontSize: 10, padding: '1px 6px', borderRadius: 10,
              background: activeTab === tab.key ? 'rgba(255,255,255,0.2)' : '#f0f2f5',
              color: activeTab === tab.key ? '#fff' : '#8892a4'
            }}>{tab.count}</span>
          </button>
        ))}
      </div>

      <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1f36', marginBottom: 6 }}>
        {filtered.length} insight{filtered.length !== 1 ? 's' : ''}
      </div>
      <div style={{ fontSize: 11, color: '#8892a4', marginBottom: 14 }}>
        Generated from live Supabase data — deals, audit log, workbench items
      </div>

      {loading ? (
        <div style={{
          background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10,
          padding: 40, textAlign: 'center', color: '#8892a4', fontSize: 13
        }}>
          <i className="ti ti-loader" style={{ fontSize: 20, display: 'block', marginBottom: 8 }} />
          Analysing your pipeline data...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10,
          padding: 40, textAlign: 'center', color: '#8892a4', fontSize: 13
        }}>
          <i className="ti ti-sparkles" style={{ fontSize: 24, display: 'block', marginBottom: 8, color: '#4f46e5' }} />
          No insights yet. Submit some leads and run analysis to generate insights.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((insight: any, i: number) => {
            const cfg = impactConfig[insight.impact] || impactConfig.medium
            return (
              <div key={i} style={{
                background: cfg.bg, border: `0.5px solid ${cfg.border}`,
                borderRadius: 10, padding: 18, transition: 'transform 0.15s',
              }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-1px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', background: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    <i className={`ti ti-${cfg.icon}`} style={{ fontSize: 13, color: cfg.iconColor }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1f36' }}>{insight.title}</div>
                      <span style={{
                        fontSize: 9, padding: '2px 7px', borderRadius: 4,
                        background: cfg.badge, color: cfg.badgeText, fontWeight: 600
                      }}>{insight.confidence}% confident</span>
                      <span style={{ fontSize: 10, color: '#8892a4', marginLeft: 'auto' }}>
                        {insight.category} · Today
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 12, color: '#4a5568', lineHeight: 1.6, marginBottom: 12, paddingLeft: 38 }}>
                  {insight.desc}
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12, paddingLeft: 38 }}>
                  {insight.tags?.map((t: string, j: number) => (
                    <span key={j} style={{
                      background: 'rgba(255,255,255,0.7)', color: '#4a5568',
                      fontSize: 10, padding: '2px 8px', borderRadius: 4,
                      border: '0.5px solid rgba(0,0,0,0.08)'
                    }}>{t}</span>
                  ))}
                </div>

                <div style={{ paddingLeft: 38 }}>
                  <button style={{
                    background: '#1a1f36', color: '#fff', border: 'none',
                    padding: '6px 14px', borderRadius: 7, fontSize: 11,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5
                  }}>
                    <i className="ti ti-arrow-right" style={{ fontSize: 12 }} />
                    {insight.action}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}