'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function Nav() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const links = [
    { href: '/amherst', label: 'Amherst' },
    { href: '/sussex',  label: 'Sussex 9' },
  ]

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: 'var(--nav-h)',
      background: 'rgba(12,11,9,0.92)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
    }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto', padding: '0 24px',
        width: '100%', display: 'flex', alignItems: 'center', gap: 32,
      }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 300, color: 'var(--gold)', letterSpacing: '-0.01em' }}>
            The Archive
          </span>
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: 4, flex: 1 }}>
          {links.map(l => {
            const active = pathname.startsWith(l.href)
            return (
              <Link key={l.href} href={l.href} style={{
                textDecoration: 'none',
                padding: '6px 14px',
                borderRadius: 'var(--radius)',
                fontSize: 12,
                fontWeight: 400,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: active ? 'var(--gold)' : 'var(--text-muted)',
                background: active ? 'var(--gold-pale)' : 'transparent',
                transition: 'all 0.15s',
              }}>
                {l.label}
              </Link>
            )
          })}
        </div>

        {/* Sign out */}
        <button onClick={signOut} style={{
          background: 'none', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', padding: '6px 14px',
          fontSize: 11, fontWeight: 400, letterSpacing: '0.1em',
          textTransform: 'uppercase', color: 'var(--text-muted)',
          cursor: 'pointer', fontFamily: 'var(--sans)',
          transition: 'all 0.15s',
        }}
          onMouseEnter={e => { (e.target as HTMLElement).style.color = 'var(--text)'; (e.target as HTMLElement).style.borderColor = 'var(--border-2)' }}
          onMouseLeave={e => { (e.target as HTMLElement).style.color = 'var(--text-muted)'; (e.target as HTMLElement).style.borderColor = 'var(--border)' }}
        >
          Sign out
        </button>
      </div>
    </nav>
  )
}
