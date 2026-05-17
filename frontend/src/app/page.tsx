'use client'

import { useEffect, useState, useRef } from 'react'
import { api } from '@/lib/api'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'

const STAGE_COLORS: any = {
  new_inbound: '#4f46e5',
  ai_qualified: '#38a169',
  outreach_sent: '#d69e2e',
  outreach_complete: '#d69e2e',
  meeting_completed: '#7c3aed',
  escalated: '#e53e3e',
  policy7_halted: '#e53e3e',
  lead_rejected: '#a0aec0',
  closed_won: '#38a169',
}

const STAGE_LABELS: any = {
  new_inbound: 'New Inbound',
  ai_qualified: 'AI Qualified',
  outreach_sent: 'Outreach Sent',
  outreach_complete: 'Outreach Done',
  meeting_completed: 'Meeting Done',
  escalated: 'Escalated',
  policy7_halted: 'Policy 7 Halted',
  lead_rejected: 'Rejected',
  closed_won: 'Closed Won',
}

function StatCard({ label, value, sub, icon, bg, iconColor, trend, trendUp }: any) {
  return (
    <div style={{
      background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10,
      padding: 16, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 10, color: '#8892a4', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>
          {label}
        </div>
        <div style={{ fontSize: 26, fontWeight: 700, color: '#1a1f36', lineHeight: 1.1 }}>{value}</div>
        {sub && <div style={{ fontSize: 11, color: '#8892a4', marginTop: 3 }}>{sub}</div>}
        {trend && (
          <div style={{ fontSize: 11, color: trendUp ? '#38a169' : '#e53e3e', marginTop: 4, display: 'flex', alignItems: 'center', gap: 3 }}>
            <i className={`ti ti-trending-${trendUp ? 'up' : 'down'}`} style={{ fontSize: 11 }} />
            {trend}
          </div>
        )}
      </div>
      <div style={{
        width: 38, height: 38, borderRadius: 9, background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
      }}>
        <i className={`ti ti-${icon}`} style={{ fontSize: 17, color: iconColor }} />
      </div>
    </div>
  )
}

function LiveBadge() {
  const [on, setOn] = useState(true)
  useEffect(() => { const t = setInterval(() => setOn(p => !p), 800); return () => clearInterval(t) }, [])
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#38a169' }}>
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: on ? '#38a169' : '#c6f6d5', transition: 'background 0.3s' }} />
      Live
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 8,
      padding: '8px 12px', fontSize: 12
    }}>
      <div style={{ fontWeight: 600, color: '#1a1f36', marginBottom: 4 }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: p.color, display: 'flex', gap: 6 }}>
          <span>{p.name}:</span><span style={{ fontWeight: 600 }}>{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState<any>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [stageData, setStageData] = useState<any[]>([])
  const [agentData, setAgentData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const intervalRef = useRef<any>(null)

  const fetchAll = async () => {
    try {
      const [d, chart, stages, agents] = await Promise.all([
        api.get<any>('/api/dashboard'),
        api.get<any[]>('/api/chart-data'),
        api.get<any[]>('/api/stage-breakdown'),
        api.get<any[]>('/api/agent-performance'),
      ])
      setData(d)
      setChartData(chart || [])
      setStageData((stages || []).map((s: any) => ({
        ...s,
        label: STAGE_LABELS[s.stage] || s.stage,
        color: STAGE_COLORS[s.stage] || '#a0aec0'
      })))
      setAgentData(agents || [])
      setLastUpdated(new Date())
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
    intervalRef.current = setInterval(fetchAll, 15000)
    return () => clearInterval(intervalRef.current)
  }, [])

  const stats = data?.stats || {}
  const activity = data?.recent_activity || []
  const deals = data?.deals || []

  const formatValue = (v: number) => {
    if (!v) return '₹0'
    if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)}Cr`
    if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`
    return `₹${(v / 1000).toFixed(0)}K`
  }

  const timeAgo = (ts: string) => {
    const diff = Date.now() - new Date(ts).getTime()
    const m = Math.floor(diff / 60000)
    if (m < 1) return 'just now'
    if (m < 60) return `${m}m ago`
    return `${Math.floor(m / 60)}h ago`
  }

  return (
    <div>
      {/* Hero */}
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: 34, fontWeight: 700, color: '#1a1f36', lineHeight: 1.2, margin: 0 }}>
            Where Intelligence<br />
            <span style={{ color: '#4f46e5' }}>Meets Human.</span>
          </h1>
          <p style={{ fontSize: 13, color: '#8892a4', marginTop: 6 }}>
            Welcome back, Anirbaan. Your AI Command Center is ready.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <LiveBadge />
          <div style={{ fontSize: 10, color: '#8892a4' }}>
            <span suppressHydrationWarning>Updated {lastUpdated.toLocaleTimeString()}</span>
          </div>
          <button
            onClick={fetchAll}
            style={{
              background: '#f0f2f5', border: 'none', borderRadius: 6,
              padding: '5px 10px', fontSize: 11, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4, color: '#4a5568'
            }}
          >
            <i className="ti ti-refresh" style={{ fontSize: 12 }} /> Refresh
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        <StatCard
          label="Total Leads"
          value={loading ? '—' : stats.total_leads ?? 0}
          sub={`${stats.qualified ?? 0} qualified`}
          icon="users" bg="#eef0ff" iconColor="#4f46e5"
          trend={stats.total_leads > 0 ? `${stats.success_rate}% success rate` : undefined}
          trendUp={true}
        />
        <StatCard
          label="Pipeline Value"
          value={loading ? '—' : formatValue(stats.pipeline_value ?? 0)}
          sub="Total estimated ARR"
          icon="currency-rupee" bg="#e8fff4" iconColor="#38a169"
          trend={stats.closed_won > 0 ? `${stats.closed_won} closed won` : 'No closed deals yet'}
          trendUp={stats.closed_won > 0}
        />
        <StatCard
          label="Avg Lead Score"
          value={loading ? '—' : `${stats.avg_score ?? 0}/100`}
          sub="Across all deals"
          icon="star" bg="#fef9e8" iconColor="#d69e2e"
          trend={stats.avg_score >= 70 ? 'Strong pipeline' : stats.avg_score >= 50 ? 'Mixed quality' : 'Review criteria'}
          trendUp={stats.avg_score >= 60}
        />
        <StatCard
          label="Workbench Items"
          value={loading ? '—' : stats.workbench_count ?? 0}
          sub={stats.workbench_count > 0 ? 'Needs attention' : 'All clear'}
          icon="alert-circle" bg={stats.workbench_count > 0 ? '#fff0f0' : '#e8fff4'}
          iconColor={stats.workbench_count > 0 ? '#e53e3e' : '#38a169'}
          trend={stats.escalated > 0 ? `${stats.escalated} escalated` : undefined}
          trendUp={false}
        />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14, marginBottom: 20 }}>

        {/* Activity Chart */}
        <div style={{ background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36', display: 'flex', alignItems: 'center', gap: 6 }}>
                <i className="ti ti-activity" style={{ fontSize: 14, color: '#4f46e5' }} />
                Agent Activity — Last 7 Days
              </div>
              <div style={{ fontSize: 11, color: '#8892a4', marginTop: 2 }}>
                Real-time actions from all 5 Supervity operators
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, color: '#8892a4', textTransform: 'uppercase', letterSpacing: 0.8 }}>Total Actions</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#1a1f36' }}>
                  {chartData.reduce((s, d) => s + (d.actions || 0), 0)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, color: '#8892a4', textTransform: 'uppercase', letterSpacing: 0.8 }}>Success</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#38a169' }}>
                  {chartData.reduce((s, d) => s + (d.success || 0), 0)}
                </div>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38a169" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#38a169" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8892a4' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="actions" stroke="#4f46e5" strokeWidth={2} fill="url(#g1)" name="Actions" />
              <Area type="monotone" dataKey="success" stroke="#38a169" strokeWidth={2} fill="url(#g2)" name="Success" />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
            {[{ color: '#4f46e5', label: 'Total Actions' }, { color: '#38a169', label: 'Successful' }].map(l => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#8892a4' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: l.color }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* Stage Breakdown Pie */}
        <div style={{ background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="ti ti-chart-donut" style={{ fontSize: 14, color: '#4f46e5' }} />
            Pipeline Stages
          </div>
          <div style={{ fontSize: 11, color: '#8892a4', marginBottom: 12 }}>Deal distribution by stage</div>
          {stageData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie data={stageData} dataKey="count" nameKey="label" cx="50%" cy="50%" outerRadius={55} strokeWidth={1}>
                    {stageData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any, n: any) => [v, n]} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                {stageData.slice(0, 4).map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: s.color }} />
                      <span style={{ color: '#4a5568' }}>{s.label}</span>
                    </div>
                    <span style={{ fontWeight: 600, color: '#1a1f36' }}>{s.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8892a4', fontSize: 12 }}>
              No deals yet
            </div>
          )}
        </div>
      </div>

      {/* Agent Performance + Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>

        {/* Agent Performance Bar */}
        <div style={{ background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="ti ti-robot" style={{ fontSize: 14, color: '#4f46e5' }} />
            Agent Performance
          </div>
          <div style={{ fontSize: 11, color: '#8892a4', marginBottom: 14 }}>Success rate per Supervity operator</div>
          {agentData.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {agentData.map((a, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                    <span style={{ color: '#4a5568' }}>{a.agent?.replace(' Agent', '')}</span>
                    <span style={{ fontWeight: 600, color: a.rate >= 80 ? '#38a169' : a.rate >= 60 ? '#d69e2e' : '#e53e3e' }}>
                      {a.rate}%
                    </span>
                  </div>
                  <div style={{ background: '#f0f2f5', borderRadius: 4, height: 6 }}>
                    <div style={{
                      height: 6, borderRadius: 4, width: `${a.rate}%`,
                      background: a.rate >= 80 ? '#38a169' : a.rate >= 60 ? '#d69e2e' : '#e53e3e',
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                  <div style={{ fontSize: 10, color: '#8892a4', marginTop: 2 }}>{a.total} total runs</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#8892a4', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>
              No agent data yet
            </div>
          )}
        </div>

        {/* Recent Deals */}
        <div style={{ background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="ti ti-briefcase" style={{ fontSize: 14, color: '#4f46e5' }} />
            Recent Deals
          </div>
          <div style={{ fontSize: 11, color: '#8892a4', marginBottom: 14 }}>Latest leads entering the pipeline</div>
          {deals.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {deals.slice(0, 5).map((d: any, i: number) => {
                const stage = STAGE_LABELS[d.deal_stage] || d.deal_stage
                const color = STAGE_COLORS[d.deal_stage] || '#a0aec0'
                const score = d.ai_lead_score
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '8px 10px', background: '#f9fafb', borderRadius: 7
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%', background: '#eef0ff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 10, fontWeight: 700, color: '#4f46e5'
                      }}>
                        {d.company_name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#1a1f36' }}>{d.company_name}</div>
                        <div style={{ fontSize: 10, color: '#8892a4' }}>{d.first_name} {d.last_name}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {score && (
                        <div style={{ fontSize: 11, fontWeight: 600, color: score >= 70 ? '#38a169' : score >= 50 ? '#d69e2e' : '#e53e3e' }}>
                          {score}
                        </div>
                      )}
                      <span style={{
                        fontSize: 9, padding: '2px 6px', borderRadius: 4, fontWeight: 500,
                        background: color + '20', color: color
                      }}>{stage}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ color: '#8892a4', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>
              No deals yet. Submit a lead to get started.
            </div>
          )}
        </div>
      </div>

      {/* Live Audit Log */}
      <div style={{ background: '#fff', border: '0.5px solid #e2e8f0', borderRadius: 10, padding: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <i className="ti ti-clock" style={{ fontSize: 15, color: '#4f46e5' }} />
          Live Agent Activity Log
          <LiveBadge />
          {loading && <span style={{ fontSize: 11, color: '#8892a4', fontWeight: 400 }}>Loading...</span>}
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr>
              {['Company', 'Agent', 'Action', 'Status', 'Time'].map(h => (
                <th key={h} style={{
                  textAlign: 'left', color: '#8892a4', fontWeight: 500, fontSize: 10,
                  textTransform: 'uppercase', letterSpacing: 0.8,
                  padding: '8px 0', borderBottom: '0.5px solid #e2e8f0'
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activity.length > 0 ? activity.slice(0, 10).map((a: any, i: number) => (
              <tr key={i} style={{ transition: 'background 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <td style={{ padding: '9px 0', borderBottom: '0.5px solid #f0f2f5', fontWeight: 500 }}>
                  {a.company_name || '—'}
                </td>
                <td style={{ padding: '9px 0', borderBottom: '0.5px solid #f0f2f5', color: '#4f46e5' }}>
                  {a.agent_name?.replace(' Agent', '') || '—'}
                </td>
                <td style={{ padding: '9px 0', borderBottom: '0.5px solid #f0f2f5', color: '#4a5568' }}>
                  {a.action?.replace(/_/g, ' ') || '—'}
                </td>
                <td style={{ padding: '9px 0', borderBottom: '0.5px solid #f0f2f5' }}>
                  <span style={{
                    fontSize: 10, padding: '2px 7px', borderRadius: 4,
                    background: a.status === 'success' ? '#e8fff4' : a.status === 'failed' ? '#fff0f0' : '#fffbeb',
                    color: a.status === 'success' ? '#38a169' : a.status === 'failed' ? '#e53e3e' : '#d69e2e'
                  }}>
                    {a.status === 'success' ? '✓ ' : a.status === 'failed' ? '✗ ' : '⏳ '}{a.status}
                  </span>
                </td>
                <td style={{ padding: '9px 0', borderBottom: '0.5px solid #f0f2f5', color: '#8892a4' }}>
                  {timeAgo(a.created_at)}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} style={{ padding: '24px 0', color: '#8892a4', textAlign: 'center' }}>
                  No agent activity yet. Trigger a lead to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}