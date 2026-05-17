'use client'

import './global.css'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const nav = [
  { label: 'PLATFORM', items: [
    { href: '/', label: 'Dashboard', icon: '⬜' },
    { href: '/workbench', label: 'Workbench', icon: '🔧' },
  ]},
  { label: 'AI INTELLIGENCE', items: [
    { href: '/policies', label: 'AI Policies', icon: '🛡' },
    { href: '/insights', label: 'AI Insights', icon: '✨' },
    { href: '/pipeline', label: 'Pipeline', icon: '📊' },
  ]},
  { label: 'SYSTEM', items: [
    { href: '/settings', label: 'Settings', icon: '⚙' },
  ]},
]

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <html lang="en">
      <head>
        <title>OmniSales Command Center</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/dist/tabler-icons.min.css" />
      </head>
      <body style={{ margin: 0, display: 'flex', height: '100vh', overflow: 'hidden', background: '#f0f2f5' }}>

        {/* Sidebar */}
        <div style={{
          width: 200, background: '#fff', borderRight: '0.5px solid #e2e8f0',
          display: 'flex', flexDirection: 'column', flexShrink: 0, height: '100vh'
        }}>
          {/* Logo */}
          <div style={{ padding: '16px', borderBottom: '0.5px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, background: '#1a1f36', borderRadius: 6,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <i className="ti ti-brain" style={{ fontSize: 14, color: '#fff' }} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1a1f36' }}>OmniSales</div>
                <div style={{ fontSize: 10, color: '#8892a4', textTransform: 'uppercase', letterSpacing: 1 }}>Command Center</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {nav.map(section => (
              <div key={section.label} style={{ marginBottom: 8 }}>
                <div style={{
                  fontSize: 9, color: '#8892a4', textTransform: 'uppercase',
                  letterSpacing: 1.2, padding: '12px 8px 4px'
                }}>
                  {section.label}
                </div>
                {section.items.map(item => {
                  const active = pathname === item.href
                  return (
                    <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '7px 8px', borderRadius: 6, cursor: 'pointer',
                        fontSize: 13, transition: 'all 0.15s',
                        background: active ? '#1a1f36' : 'transparent',
                        color: active ? '#fff' : '#4a5568',
                        marginBottom: 2
                      }}>
                        {item.label}
                      </div>
                    </Link>
                  )
                })}
              </div>
            ))}
          </div>

          {/* User */}
          <div style={{ padding: 12, borderTop: '0.5px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', background: '#4f46e5',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, color: '#fff', fontWeight: 600
              }}>AG</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 500, color: '#1a1f36' }}>Anirbaan Ghatak</div>
                <div style={{ fontSize: 10, color: '#8892a4' }}>Sales Lead</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Topbar */}
          <div style={{
            background: '#fff', borderBottom: '0.5px solid #e2e8f0',
            padding: '0 24px', height: 48, display: 'flex',
            alignItems: 'center', justifyContent: 'space-between', flexShrink: 0
          }}>
            <div style={{ fontSize: 13, color: '#8892a4' }}>
              <span style={{ color: '#1a1f36', fontWeight: 500 }}>OmniSales</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                background: '#4f46e5', color: '#fff', border: 'none',
                padding: '6px 12px', borderRadius: 6, fontSize: 12,
                fontWeight: 500, cursor: 'pointer', display: 'flex',
                alignItems: 'center', gap: 6
              }}>
                <i className="ti ti-brain" style={{ fontSize: 13 }} />
                AI Manager
                <span style={{
                  background: 'rgba(255,255,255,0.2)', borderRadius: 4,
                  padding: '1px 5px', fontSize: 10
                }}>⌘1</span>
              </div>
              <div style={{ position: 'relative' }}>
                <div style={{
                  width: 32, height: 32, border: '0.5px solid #e2e8f0',
                  borderRadius: 6, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer', background: '#fff'
                }}>
                  <i className="ti ti-bell" style={{ fontSize: 15, color: '#4a5568' }} />
                </div>
                <div style={{
                  position: 'absolute', top: -4, right: -4, background: '#e53e3e',
                  color: '#fff', fontSize: 9, width: 14, height: 14, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>3</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', background: '#4f46e5',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, color: '#fff', fontWeight: 600
                }}>AG</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: '#1a1f36' }}>Anirbaan</div>
                  <div style={{ fontSize: 10, color: '#8892a4' }}>Sales Lead</div>
                </div>
              </div>
            </div>
          </div>

          {/* Page content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
            {children}
          </div>
        </div>
      </body>
    </html>
  )
}