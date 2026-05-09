import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'

export default async function SussexLessonPage({
  params,
}: {
  params: Promise<{ name: string }>
}) {
  const { name } = await params
  const supabase = await createClient()

  const [lessonRes, ahRes, ayRes, transcriptsRes] = await Promise.all([
    supabase.from('sussex_lesson').select('*').eq('name', name).single(),
    supabase.from('ah_sussex_atm').select('*, amherst_session:amherst_session_id(id, title, type, session_date)').eq('sussex_name', name),
    supabase.from('ay_sussex_atm').select('*, ay_source:ay_source_id(id, atm_title)').eq('sussex_name', name),
    supabase.from('sussex_transcript').select('id, title, content, is_public, created_at, user_id').eq('sussex_name', name).order('created_at', { ascending: false }),
  ])

  const lesson = lessonRes.data
  if (!lesson) notFound()

  const ahLinks = ahRes.data ?? []
  const ayLinks = ayRes.data ?? []
  const transcripts = transcriptsRes.data ?? []

  const typeColors: Record<string, string> = {
    ATM: 'badge-atm', Talk: 'badge-talk', FI: 'badge-fi',
  }

  function parseTopic(topic: string | null) {
    if (!topic) return []
    const blocks: { type: string; title: string; ah: string | null; ay: string | null }[] = []
    const re = /(ATM|Talk|FI|Video|Partner Work|Group Work)\s*\(([^)]+)\)/g
    let m
    while ((m = re.exec(topic)) !== null) {
      const raw = m[2]
      const ahMatch = raw.match(/AH\s+(\d{2}\/\d{2}\/\d{2,4})/)
      const ayMatch = raw.match(/AY#(\d+)/)
      const title = raw
        .replace(/;\s*AH\s+[\d/]+/g, '')
        .replace(/;\s*AY#\d+/g, '')
        .replace(/,\s*AH\s+[\d/]+/g, '')
        .trim().replace(/;$/, '').trim()
      blocks.push({
        type: m[1],
        title,
        ah: ahMatch ? ahMatch[1] : null,
        ay: ayMatch ? `AY ${parseInt(ayMatch[1]).toString().padStart(3, '0')}` : null,
      })
    }
    return blocks
  }

  const topicBlocks = parseTopic(lesson.topic)

  return (
    <>
      <Nav />
      <main className="page">
        <div className="container-narrow" style={{ paddingTop: 48, paddingBottom: 80 }}>

          {/* Breadcrumb */}
          <div className="fade-up" style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link href="/sussex" style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'none' }}>
              ← Sussex 9
            </Link>
            <span style={{ color: 'var(--border-2)' }}>·</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{lesson.name}</span>
          </div>

          {/* Header */}
          <div className="fade-up" style={{ marginBottom: 36, animationDelay: '0.05s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
              <span className={`badge ${typeColors[lesson.type ?? ''] ?? 'badge-talk'}`}>{lesson.type}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Year {lesson.year} · Segment {lesson.segment}
              </span>
              {lesson.duration && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>· {lesson.duration}</span>
              )}
            </div>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 34, fontWeight: 300, lineHeight: 1.2, color: 'var(--text)', letterSpacing: '-0.01em', marginBottom: 10 }}>
              {topicBlocks[0]?.title || lesson.topic || lesson.name}
            </h1>
            {lesson.teacher && (
              <p style={{ fontSize: 14, color: 'var(--gold-dim)', letterSpacing: '0.05em' }}>
                {lesson.teacher}
              </p>
            )}
          </div>

          {/* Recording player placeholder */}
          {lesson.storage_path ? (
            <div className="fade-up" style={{ animationDelay: '0.08s', marginBottom: 32,
              padding: '20px 24px', background: 'var(--surface)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius)',
            }}>
              <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>Recording</p>
              <audio controls style={{ width: '100%', accentColor: 'var(--gold)' }}>
                <source src={lesson.storage_path} />
              </audio>
            </div>
          ) : (
            <div className="fade-up" style={{ animationDelay: '0.08s', marginBottom: 32,
              padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12,
              border: '1px dashed var(--border)', borderRadius: 'var(--radius)',
            }}>
              <span style={{ fontSize: 18, opacity: 0.4 }}>🎵</span>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Recording not yet uploaded
              </p>
            </div>
          )}

          {/* Topic blocks */}
          {topicBlocks.length > 0 && (
            <div className="fade-up" style={{ animationDelay: '0.1s', marginBottom: 32 }}>
              <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 14 }}>
                Content
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {topicBlocks.map((b, i) => (
                  <div key={i} style={{
                    padding: '14px 18px', background: 'var(--surface)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                    display: 'flex', alignItems: 'flex-start', gap: 14,
                  }}>
                    <span className={`badge ${typeColors[b.type] ?? 'badge-talk'}`} style={{ flexShrink: 0, marginTop: 2 }}>{b.type}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.4 }}>{b.title}</p>
                      <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
                        {b.ah && (
                          <span style={{ fontSize: 10, color: 'var(--gold-dim)', letterSpacing: '0.1em' }}>
                            AH {b.ah}
                          </span>
                        )}
                        {b.ay && (
                          <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
                            {b.ay}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Amherst links */}
          {ahLinks.length > 0 && (
            <div className="fade-up" style={{ animationDelay: '0.12s', marginBottom: 32 }}>
              <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 14 }}>
                Amherst Source
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {ahLinks.map((link, i) => {
                  const session = link.amherst_session as { id: number; title: string; type: string; session_date: string } | null
                  return (
                    <Link key={i} href={session ? `/amherst/${session.id}` : '#'} style={{ textDecoration: 'none' }}>
                      <div style={{
                        padding: '14px 18px', background: 'var(--gold-pale)',
                        border: '1px solid rgba(201,169,110,0.2)', borderRadius: 'var(--radius)',
                        display: 'flex', alignItems: 'center', gap: 14,
                        transition: 'background 0.15s',
                      }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(201,169,110,0.18)'}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'var(--gold-pale)'}
                      >
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 13, color: 'var(--gold)', lineHeight: 1.3 }}>
                            {link.ah_title || session?.title}
                          </p>
                          {link.ah_date && (
                            <p style={{ fontSize: 11, color: 'var(--gold-dim)', marginTop: 4 }}>
                              {new Date(link.ah_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </p>
                          )}
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--gold-dim)', flexShrink: 0 }}>View session →</span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* AY source links */}
          {ayLinks.length > 0 && (
            <div className="fade-up" style={{ animationDelay: '0.14s', marginBottom: 32 }}>
              <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 14 }}>
                AY Source
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {ayLinks.map((link, i) => {
                  const src = link.ay_source as { id: string; atm_title: string } | null
                  return (
                    <div key={i} style={{
                      padding: '14px 18px', background: 'var(--surface)',
                      border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                      display: 'flex', alignItems: 'center', gap: 14,
                    }}>
                      <span style={{
                        fontSize: 10, fontFamily: 'monospace', color: 'var(--text-muted)',
                        padding: '3px 8px', background: 'var(--bg-3)',
                        borderRadius: 2, flexShrink: 0,
                      }}>
                        {src?.id ?? link.ay_source_id}
                      </span>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>{link.sussex_title || src?.atm_title}</p>
                        {src?.atm_title && link.sussex_title && src.atm_title !== link.sussex_title && (
                          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>AY: {src.atm_title}</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Transcripts */}
          <div className="fade-up" style={{ animationDelay: '0.16s' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Transcripts {transcripts.length > 0 && `(${transcripts.length})`}
              </p>
              <AddTranscriptButton lessonName={lesson.name} />
            </div>

            {transcripts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {transcripts.map(t => (
                  <div key={t.id} style={{
                    padding: '20px 24px', background: 'var(--bg-2)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                      <p style={{ fontSize: 13, color: 'var(--text)', fontWeight: 400, flex: 1 }}>
                        {t.title || 'Untitled transcript'}
                      </p>
                      {t.is_public && (
                        <span style={{ fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase',
                          color: 'var(--green)', padding: '2px 6px',
                          border: '1px solid rgba(138,184,144,0.3)', borderRadius: 2 }}>
                          Public
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {new Date(t.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <div style={{
                      fontFamily: 'var(--serif)', fontSize: 15, lineHeight: 1.85,
                      color: 'var(--text-dim)', fontWeight: 300,
                      whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                      maxHeight: 400, overflowY: 'auto',
                    }}>
                      {t.content}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                padding: '32px', textAlign: 'center',
                border: '1px dashed var(--border)', borderRadius: 'var(--radius)',
                color: 'var(--text-muted)', fontSize: 13, fontStyle: 'italic',
              }}>
                No transcripts yet. Add the first one.
              </div>
            )}
          </div>

        </div>
      </main>
    </>
  )
}

// Placeholder — will be a proper modal/drawer in the next iteration
function AddTranscriptButton({ lessonName }: { lessonName: string }) {
  return (
    <button style={{
      background: 'none', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '6px 14px',
      fontSize: 11, fontWeight: 400, letterSpacing: '0.1em',
      textTransform: 'uppercase', color: 'var(--text-muted)',
      cursor: 'pointer', fontFamily: 'var(--sans)',
    }}>
      + Add transcript
    </button>
  )
}
