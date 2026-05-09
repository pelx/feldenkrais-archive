import { createClient } from '@/lib/supabase/server'
import Nav from '@/components/Nav'
import Link from 'next/link'

export const metadata = { title: 'Amherst Training — The Archive' }

export default async function AmherstPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; vol?: string }>
}) {
  const { q, type, vol } = await searchParams
  const supabase = await createClient()

  // Build query
  let query = supabase
    .from('amherst_session')
    .select('id, session_date, session_part, type, title, key_content, volume_id, volume_title')
    .order('id')

  if (q) query = query.textSearch('search_vector', q, { type: 'websearch', config: 'english' })
  if (type) query = query.eq('type', type)
  if (vol) query = query.eq('volume_id', parseInt(vol))

  const { data: sessions } = await query.limit(200)

  // Group by volume for display
  const grouped: Record<string, typeof sessions> = {}
  for (const s of sessions ?? []) {
    const key = `${s.volume_id}::${s.volume_title}`
    if (!grouped[key]) grouped[key] = []
    grouped[key]!.push(s)
  }

  const typeColors: Record<string, string> = {
    ATM: 'badge-atm', Talk: 'badge-talk', FI: 'badge-fi',
  }

  return (
    <>
      <Nav />
      <main className="page">
        <div className="container" style={{ paddingTop: 48, paddingBottom: 80 }}>

          {/* Header */}
          <div className="fade-up" style={{ marginBottom: 40 }}>
            <p style={{ fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>
              Year 1 · Year 2 · 1980–1981
            </p>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 48, fontWeight: 300, color: 'var(--text)', lineHeight: 1.1, letterSpacing: '-0.01em' }}>
              Amherst <em style={{ fontStyle: 'italic', color: 'var(--gold)' }}>Training</em>
            </h1>
            <p style={{ marginTop: 12, color: 'var(--text-dim)', fontSize: 14, fontWeight: 300 }}>
              {sessions?.length ?? 0} sessions across 17 volumes
            </p>
          </div>

          {/* Filters */}
          <form method="GET" style={{ display: 'flex', gap: 10, marginBottom: 36, flexWrap: 'wrap' }}>
            <input
              name="q"
              defaultValue={q}
              placeholder="Search sessions, ATMs, talks…"
              style={{
                flex: 1, minWidth: 240,
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '10px 14px',
                color: 'var(--text)', fontSize: 13, fontFamily: 'var(--sans)',
                outline: 'none',
              }}
            />
            <select name="type" defaultValue={type ?? ''} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 14px',
              color: type ? 'var(--text)' : 'var(--text-muted)',
              fontSize: 12, fontFamily: 'var(--sans)', outline: 'none', cursor: 'pointer',
            }}>
              <option value="">All types</option>
              <option value="ATM">ATM</option>
              <option value="Talk">Talk</option>
              <option value="FI">FI</option>
            </select>
            <select name="vol" defaultValue={vol ?? ''} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 14px',
              color: vol ? 'var(--text)' : 'var(--text-muted)',
              fontSize: 12, fontFamily: 'var(--sans)', outline: 'none', cursor: 'pointer',
            }}>
              <option value="">All volumes</option>
              {Array.from({ length: 17 }, (_, i) => i + 1).map(v => (
                <option key={v} value={v}>Volume {v}</option>
              ))}
            </select>
            <button type="submit" style={{
              background: 'var(--gold)', border: 'none', borderRadius: 'var(--radius)',
              padding: '10px 20px', fontSize: 11, fontWeight: 500,
              letterSpacing: '0.15em', textTransform: 'uppercase',
              color: 'var(--bg)', cursor: 'pointer', fontFamily: 'var(--sans)',
            }}>
              Search
            </button>
            {(q || type || vol) && (
              <Link href="/amherst" style={{
                display: 'flex', alignItems: 'center',
                padding: '10px 14px', fontSize: 11, color: 'var(--text-muted)',
                textDecoration: 'none', letterSpacing: '0.1em',
              }}>
                Clear
              </Link>
            )}
          </form>

          {/* Results */}
          {q || type || vol ? (
            // Flat list when searching/filtering
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {(sessions ?? []).map(s => (
                <SessionRow key={s.id} s={s} typeColors={typeColors} />
              ))}
              {sessions?.length === 0 && (
                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', padding: '40px 0', textAlign: 'center' }}>
                  No sessions match your search.
                </p>
              )}
            </div>
          ) : (
            // Grouped by volume
            Object.entries(grouped).map(([key, vol_sessions]) => {
              const [, volTitle] = key.split('::')
              return (
                <div key={key} style={{ marginBottom: 48 }}>
                  <div style={{
                    display: 'flex', alignItems: 'baseline', gap: 16,
                    marginBottom: 12, paddingBottom: 12,
                    borderBottom: '1px solid var(--border)',
                  }}>
                    <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, fontWeight: 300, color: 'var(--text)' }}>
                      {volTitle}
                    </h2>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
                      {vol_sessions?.length} sessions
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {(vol_sessions ?? []).map(s => (
                      <SessionRow key={s.id} s={s} typeColors={typeColors} />
                    ))}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </main>
    </>
  )
}

function SessionRow({ s, typeColors }: {
  s: { id: number; session_date: string | null; session_part: string | null; type: string | null; title: string; key_content: string | null }
  typeColors: Record<string, string>
}) {
  return (
    <Link href={`/amherst/${s.id}`} style={{ textDecoration: 'none' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '120px 60px 1fr',
        gap: 16, alignItems: 'center',
        padding: '12px 16px',
        borderRadius: 'var(--radius)',
        border: '1px solid transparent',
        transition: 'all 0.15s',
        cursor: 'pointer',
      }}
        onMouseEnter={e => {
          const el = e.currentTarget as HTMLElement
          el.style.background = 'var(--surface)'
          el.style.borderColor = 'var(--border)'
        }}
        onMouseLeave={e => {
          const el = e.currentTarget as HTMLElement
          el.style.background = 'transparent'
          el.style.borderColor = 'transparent'
        }}
      >
        <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
          {s.session_date ? new Date(s.session_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
          {s.session_part && <span style={{ display: 'block', fontSize: 10, marginTop: 2, color: 'var(--text-muted)', opacity: 0.6 }}>{s.session_part}</span>}
        </span>
        <span className={`badge ${typeColors[s.type ?? ''] ?? 'badge-talk'}`}>{s.type}</span>
        <div>
          <p style={{ fontSize: 14, color: 'var(--text)', fontWeight: 400, lineHeight: 1.3 }}>{s.title}</p>
          {s.key_content && (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3, lineHeight: 1.4,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
              {s.key_content}
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}
