import { createClient } from '@/lib/supabase/server'
import Nav from '@/components/Nav'
import Link from 'next/link'

export const metadata = { title: 'Sussex 9 — The Archive' }

export default async function SussexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; year?: string; teacher?: string }>
}) {
  const { q, type, year, teacher } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('sussex_lesson')
    .select('name, year, segment, teacher, type, tag, topic, duration, amherst_session_id')
    .order('year')
    .order('segment')

  if (q) query = query.textSearch('search_vector', q, { type: 'websearch', config: 'english' })
  if (type) query = query.eq('type', type)
  if (year) query = query.eq('year', parseInt(year))
  if (teacher) query = query.eq('teacher', teacher)

  const { data: lessons } = await query.limit(300)

  // Unique teachers for filter
  const { data: teacherRows } = await supabase
    .from('sussex_lesson')
    .select('teacher')
    .not('teacher', 'is', null)
  const teachers = [...new Set(teacherRows?.map(r => r.teacher).filter(Boolean))].sort()

  // Group by year
  const grouped: Record<number, typeof lessons> = {}
  for (const l of lessons ?? []) {
    if (!grouped[l.year]) grouped[l.year] = []
    grouped[l.year]!.push(l)
  }

  const typeColors: Record<string, string> = {
    ATM: 'badge-atm', Talk: 'badge-talk', FI: 'badge-fi',
  }

  function extractCoreTopic(topic: string | null) {
    if (!topic) return ''
    // Get first parenthesised block
    const m = topic.match(/\(([^)]+)\)/)
    return m ? m[1].replace(/;\s*AH\s+\d{2}\/\d{2}\/\d{2,4}/g, '').replace(/;\s*AY#\d+/g, '').trim() : topic
  }

  return (
    <>
      <Nav />
      <main className="page">
        <div className="container" style={{ paddingTop: 48, paddingBottom: 80 }}>

          {/* Header */}
          <div className="fade-up" style={{ marginBottom: 40 }}>
            <p style={{ fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>
              Sussex · Years 1–3
            </p>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 48, fontWeight: 300, color: 'var(--text)', lineHeight: 1.1, letterSpacing: '-0.01em' }}>
              Sussex <em style={{ fontStyle: 'italic', color: 'var(--gold)' }}>9</em>
            </h1>
            <p style={{ marginTop: 12, color: 'var(--text-dim)', fontSize: 14, fontWeight: 300 }}>
              {lessons?.length ?? 0} recorded lessons
            </p>
          </div>

          {/* Filters */}
          <form method="GET" style={{ display: 'flex', gap: 10, marginBottom: 36, flexWrap: 'wrap' }}>
            <input
              name="q"
              defaultValue={q}
              placeholder="Search lessons, teachers, topics…"
              style={{
                flex: 1, minWidth: 240,
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '10px 14px',
                color: 'var(--text)', fontSize: 13, fontFamily: 'var(--sans)', outline: 'none',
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
            <select name="year" defaultValue={year ?? ''} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 14px',
              color: year ? 'var(--text)' : 'var(--text-muted)',
              fontSize: 12, fontFamily: 'var(--sans)', outline: 'none', cursor: 'pointer',
            }}>
              <option value="">All years</option>
              {[1, 2, 3].map(y => <option key={y} value={y}>Year {y}</option>)}
            </select>
            <select name="teacher" defaultValue={teacher ?? ''} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '10px 14px',
              color: teacher ? 'var(--text)' : 'var(--text-muted)',
              fontSize: 12, fontFamily: 'var(--sans)', outline: 'none', cursor: 'pointer', maxWidth: 200,
            }}>
              <option value="">All teachers</option>
              {teachers.map(t => <option key={t} value={t!}>{t}</option>)}
            </select>
            <button type="submit" style={{
              background: 'var(--gold)', border: 'none', borderRadius: 'var(--radius)',
              padding: '10px 20px', fontSize: 11, fontWeight: 500,
              letterSpacing: '0.15em', textTransform: 'uppercase',
              color: 'var(--bg)', cursor: 'pointer', fontFamily: 'var(--sans)',
            }}>
              Search
            </button>
            {(q || type || year || teacher) && (
              <Link href="/sussex" style={{
                display: 'flex', alignItems: 'center',
                padding: '10px 14px', fontSize: 11, color: 'var(--text-muted)', textDecoration: 'none',
              }}>
                Clear
              </Link>
            )}
          </form>

          {/* Results */}
          {(q || type || year || teacher) ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {(lessons ?? []).map(l => (
                <SussexRow key={l.name} l={l} typeColors={typeColors} extractCoreTopic={extractCoreTopic} />
              ))}
              {lessons?.length === 0 && (
                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', padding: '40px 0', textAlign: 'center' }}>
                  No lessons match your search.
                </p>
              )}
            </div>
          ) : (
            Object.entries(grouped).map(([yearKey, year_lessons]) => (
              <div key={yearKey} style={{ marginBottom: 48 }}>
                <div style={{
                  display: 'flex', alignItems: 'baseline', gap: 16,
                  marginBottom: 12, paddingBottom: 12,
                  borderBottom: '1px solid var(--border)',
                }}>
                  <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, fontWeight: 300, color: 'var(--text)' }}>
                    Year {yearKey}
                  </h2>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
                    {year_lessons?.length} lessons
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {(year_lessons ?? []).map(l => (
                    <SussexRow key={l.name} l={l} typeColors={typeColors} extractCoreTopic={extractCoreTopic} />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </>
  )
}

function SussexRow({ l, typeColors, extractCoreTopic }: {
  l: { name: string; segment: number | null; teacher: string | null; type: string | null; topic: string | null; duration: string | null; amherst_session_id: number | null }
  typeColors: Record<string, string>
  extractCoreTopic: (t: string | null) => string
}) {
  const coreTopic = extractCoreTopic(l.topic)
  const hasAmherst = !!l.amherst_session_id

  return (
    <Link href={`/sussex/${l.name}`} style={{ textDecoration: 'none' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '72px 60px 1fr auto',
        gap: 16, alignItems: 'center',
        padding: '12px 16px',
        borderRadius: 'var(--radius)',
        border: '1px solid transparent',
        transition: 'all 0.15s',
      }}
        onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'var(--surface)'; el.style.borderColor = 'var(--border)' }}
        onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'transparent'; el.style.borderColor = 'transparent' }}
      >
        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', letterSpacing: '0.05em' }}>
          {l.name}
        </span>
        <span className={`badge ${typeColors[l.type ?? ''] ?? 'badge-talk'}`}>{l.type}</span>
        <div>
          <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.3 }}>
            {coreTopic || l.topic || '—'}
          </p>
          {l.teacher && (
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{l.teacher}</p>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          {hasAmherst && (
            <span title="Linked to Amherst session" style={{
              fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase',
              color: 'var(--gold-dim)', padding: '2px 6px',
              border: '1px solid rgba(201,169,110,0.2)', borderRadius: 2,
            }}>AH</span>
          )}
          {l.duration && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l.duration}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
