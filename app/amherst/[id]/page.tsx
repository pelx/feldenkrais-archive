import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Link from 'next/link'

export default async function AmherstSessionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [sessionRes, transcriptRes, atmRes, talkRes] = await Promise.all([
    supabase.from('amherst_session').select('*').eq('id', parseInt(id)).single(),
    supabase.from('amherst_transcript').select('content, page_start, page_end').eq('session_id', parseInt(id)).single(),
    supabase.from('atm_lesson').select('*').eq('session_id', parseInt(id)).single(),
    supabase.from('talk').select('*').eq('session_id', parseInt(id)).single(),
  ])

  const session = sessionRes.data
  if (!session) notFound()

  const transcript = transcriptRes.data
  const atm = atmRes.data
  const talk = talkRes.data

  const typeColors: Record<string, string> = {
    ATM: 'badge-atm', Talk: 'badge-talk', FI: 'badge-fi',
  }

  return (
    <>
      <Nav />
      <main className="page">
        <div className="container-narrow" style={{ paddingTop: 48, paddingBottom: 80 }}>

          {/* Breadcrumb */}
          <div className="fade-up" style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link href="/amherst" style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'none', letterSpacing: '0.05em' }}>
              ← Amherst
            </Link>
            <span style={{ color: 'var(--border-2)' }}>·</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{session.volume_title}</span>
          </div>

          {/* Header */}
          <div className="fade-up" style={{ marginBottom: 40, animationDelay: '0.05s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <span className={`badge ${typeColors[session.type ?? ''] ?? 'badge-talk'}`}>{session.type}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {session.session_date ? new Date(session.session_date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                {session.session_part && ` · ${session.session_part}`}
              </span>
            </div>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 38, fontWeight: 300, lineHeight: 1.15, color: 'var(--text)', letterSpacing: '-0.01em' }}>
              {session.title}
            </h1>
          </div>

          {/* Key content summary */}
          {session.key_content && (
            <div className="fade-up" style={{ animationDelay: '0.1s', marginBottom: 36,
              padding: '20px 24px', background: 'var(--surface)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              borderLeft: '3px solid var(--gold)',
            }}>
              <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold-dim)', marginBottom: 10 }}>
                Summary
              </p>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-dim)', fontWeight: 300 }}>
                {session.key_content}
              </p>
            </div>
          )}

          {/* ATM detail */}
          {atm && (
            <div className="fade-up" style={{ animationDelay: '0.12s', marginBottom: 28,
              padding: '24px', background: 'var(--surface)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius)',
            }}>
              <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8ab890', marginBottom: 16 }}>
                ATM Lesson {atm.atm_number && `#${atm.atm_number}`}
              </p>
              {atm.position && (
                <div style={{ marginBottom: 12 }}>
                  <span style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Position · </span>
                  <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>{atm.position}</span>
                </div>
              )}
              {atm.key_movements && (
                <div style={{ marginBottom: 12 }}>
                  <p style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>Key Movements</p>
                  <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-dim)', fontWeight: 300 }}>{atm.key_movements}</p>
                </div>
              )}
              {atm.themes && (
                <div>
                  <p style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>Themes</p>
                  <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-dim)', fontWeight: 300 }}>{atm.themes}</p>
                </div>
              )}
            </div>
          )}

          {/* Talk detail */}
          {talk && (
            <div className="fade-up" style={{ animationDelay: '0.12s', marginBottom: 28,
              padding: '24px', background: 'var(--surface)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius)',
            }}>
              <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 16 }}>
                Talk
              </p>
              {talk.core_idea && (
                <div style={{ marginBottom: 16 }}>
                  <p style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>Core Idea</p>
                  <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--text-dim)', fontWeight: 300 }}>{talk.core_idea}</p>
                </div>
              )}
              {talk.notable_quotes && (
                <div>
                  <p style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>Notable Quotes</p>
                  <blockquote style={{
                    fontSize: 14, lineHeight: 1.75, color: 'var(--text-dim)', fontWeight: 300,
                    fontStyle: 'italic', fontFamily: 'var(--serif)',
                    paddingLeft: 16, borderLeft: '2px solid var(--border-2)',
                  }}>
                    {talk.notable_quotes}
                  </blockquote>
                </div>
              )}
            </div>
          )}

          {/* Transcript */}
          {transcript?.content && (
            <div className="fade-up" style={{ animationDelay: '0.15s' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
                <p style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Transcript
                </p>
                {transcript.page_start && (
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    pp. {transcript.page_start}–{transcript.page_end}
                  </span>
                )}
              </div>
              <div style={{
                padding: '28px 32px',
                background: 'var(--bg-2)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                maxHeight: 520,
                overflowY: 'auto',
              }}>
                <div style={{
                  fontFamily: 'var(--serif)', fontSize: 16, lineHeight: 1.9,
                  color: 'var(--text-dim)', fontWeight: 300,
                  whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                }}>
                  {transcript.content}
                </div>
              </div>
            </div>
          )}

          {!transcript?.content && (
            <div style={{
              padding: '32px', textAlign: 'center',
              border: '1px dashed var(--border)', borderRadius: 'var(--radius)',
              color: 'var(--text-muted)', fontSize: 13, fontStyle: 'italic',
            }}>
              Transcript not yet imported for this session.
            </div>
          )}

        </div>
      </main>
    </>
  )
}
