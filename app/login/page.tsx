'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin')
  const [resetSent, setResetSent] = useState(false)
  const [signupDone, setSignupDone] = useState(false)

  function clearState() {
    setError(null)
    setResetSent(false)
    setSignupDone(false)
  }

  async function handleSignIn(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false) }
    else { router.push('/'); router.refresh() }
  }

  async function handleSignUp(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signUp({
      email, password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) { setError(error.message); setLoading(false) }
    else { setSignupDone(true); setLoading(false) }
  }

  async function handleReset(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
    })
    if (error) { setError(error.message) } else { setResetSent(true) }
    setLoading(false)
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garant:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Jost:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .root {
          min-height: 100vh;
          background: #f5f2ec;
          display: flex;
          font-family: 'Jost', sans-serif;
        }

        .panel-left {
          width: 44%;
          background: #1a1712;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 48px;
        }
        @media (max-width: 700px) { .panel-left { display: none; } }

        .panel-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse at 30% 65%, rgba(201,169,110,0.14) 0%, transparent 60%),
            radial-gradient(ellipse at 75% 20%, rgba(201,169,110,0.06) 0%, transparent 50%);
        }

        .panel-logo {
          position: absolute;
          top: 40px;
          left: 48px;
          font-family: 'Cormorant Garant', serif;
          font-size: 22px;
          font-weight: 300;
          color: #c9a96e;
          letter-spacing: -0.01em;
          z-index: 1;
        }

        .panel-quote {
          position: relative;
          z-index: 1;
        }
        .panel-quote blockquote {
          font-family: 'Cormorant Garant', serif;
          font-size: 23px;
          font-weight: 300;
          font-style: italic;
          line-height: 1.6;
          color: #d4c5a0;
          margin-bottom: 20px;
        }
        .panel-quote cite {
          font-size: 10px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #6a5f45;
          font-style: normal;
        }

        .panel-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 40px;
        }

        .form-card {
          width: 100%;
          max-width: 380px;
          animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .tabs {
          display: flex;
          background: #ece8e0;
          border-radius: 6px;
          padding: 3px;
          margin-bottom: 36px;
        }
        .tab {
          flex: 1;
          padding: 9px;
          border: none;
          border-radius: 4px;
          background: transparent;
          font-family: 'Jost', sans-serif;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #9a8f78;
          cursor: pointer;
          transition: all 0.15s;
        }
        .tab.active {
          background: #fff;
          color: #2a2620;
          box-shadow: 0 1px 4px rgba(0,0,0,0.08);
        }
        .tab:hover:not(.active) { color: #5a5040; }

        .form-heading {
          font-family: 'Cormorant Garant', serif;
          font-size: 34px;
          font-weight: 300;
          color: #1a1712;
          line-height: 1.1;
          margin-bottom: 6px;
          letter-spacing: -0.01em;
        }
        .form-sub {
          font-size: 13px;
          color: #9a8f78;
          margin-bottom: 28px;
          font-weight: 300;
          line-height: 1.5;
        }

        .field { display: flex; flex-direction: column; gap: 7px; margin-bottom: 14px; }
        .label {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #7a7060;
        }
        .input {
          background: #fff;
          border: 1.5px solid #ddd8ce;
          border-radius: 5px;
          padding: 12px 14px;
          font-family: 'Jost', sans-serif;
          font-size: 14px;
          font-weight: 300;
          color: #1a1712;
          outline: none;
          transition: border-color 0.15s;
          width: 100%;
        }
        .input::placeholder { color: #bbb4a8; }
        .input:focus { border-color: #c9a96e; }

        .error-box {
          font-size: 12.5px;
          color: #b05a4a;
          padding: 11px 14px;
          background: #fdf0ed;
          border: 1px solid #f0cdc7;
          border-radius: 5px;
          margin-bottom: 14px;
          line-height: 1.5;
        }

        .success-box {
          font-size: 13px;
          color: #3d7a50;
          padding: 20px;
          background: #edf6f0;
          border: 1px solid #bce3cc;
          border-radius: 5px;
          line-height: 1.7;
          text-align: center;
        }

        .btn {
          width: 100%;
          margin-top: 8px;
          padding: 14px;
          background: #1a1712;
          border: none;
          border-radius: 5px;
          font-family: 'Jost', sans-serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #f5f2ec;
          cursor: pointer;
          transition: background 0.15s, opacity 0.15s;
        }
        .btn:hover:not(:disabled) { background: #2e2920; }
        .btn:disabled { opacity: 0.45; cursor: not-allowed; }

        .form-footer { margin-top: 22px; text-align: center; }
        .link-btn {
          font-size: 12px;
          color: #9a8f78;
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Jost', sans-serif;
          letter-spacing: 0.04em;
          transition: color 0.15s;
          padding: 0;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .link-btn:hover { color: #1a1712; }
      `}</style>

      <div className="root">

        {/* Left decorative panel */}
        <div className="panel-left">
          <span className="panel-logo">The Archive</span>
          <div className="panel-quote">
            <blockquote>
              "Make the impossible possible, the possible easy, the easy elegant."
            </blockquote>
            <cite>Moshé Feldenkrais</cite>
          </div>
        </div>

        {/* Right form panel */}
        <div className="panel-right">
          <div className="form-card">

            {mode === 'reset' ? (
              <>
                <h1 className="form-heading">Reset password</h1>
                <p className="form-sub">Enter your email and we'll send a reset link.</p>
                {resetSent ? (
                  <div className="success-box">
                    A reset link has been sent to <strong>{email}</strong>.<br />
                    Check your inbox.
                  </div>
                ) : (
                  <form onSubmit={handleReset}>
                    <div className="field">
                      <label className="label">Email</label>
                      <input className="input" type="email" placeholder="your@email.com"
                        value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>
                    {error && <div className="error-box">{error}</div>}
                    <button className="btn" type="submit" disabled={loading}>
                      {loading ? 'Sending…' : 'Send Reset Link'}
                    </button>
                  </form>
                )}
                <div className="form-footer">
                  <button className="link-btn" onClick={() => { setMode('signin'); clearState() }}>
                    ← Back to sign in
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="tabs">
                  <button className={`tab ${mode === 'signin' ? 'active' : ''}`}
                    onClick={() => { setMode('signin'); clearState() }}>
                    Sign In
                  </button>
                  <button className={`tab ${mode === 'signup' ? 'active' : ''}`}
                    onClick={() => { setMode('signup'); clearState() }}>
                    Sign Up
                  </button>
                </div>

                {mode === 'signin' ? (
                  <>
                    <h1 className="form-heading">Welcome back</h1>
                    <p className="form-sub">Sign in to access the archive.</p>
                    <form onSubmit={handleSignIn}>
                      <div className="field">
                        <label className="label" htmlFor="email">Email</label>
                        <input id="email" className="input" type="email" placeholder="your@email.com"
                          value={email} onChange={e => setEmail(e.target.value)}
                          required autoComplete="email" />
                      </div>
                      <div className="field">
                        <label className="label" htmlFor="password">Password</label>
                        <input id="password" className="input" type="password" placeholder="••••••••"
                          value={password} onChange={e => setPassword(e.target.value)}
                          required autoComplete="current-password" />
                      </div>
                      {error && <div className="error-box">{error}</div>}
                      <button className="btn" type="submit" disabled={loading}>
                        {loading ? 'Signing in…' : 'Sign In'}
                      </button>
                    </form>
                    <div className="form-footer">
                      <button className="link-btn" onClick={() => { setMode('reset'); clearState() }}>
                        Forgot your password?
                      </button>
                    </div>
                  </>
                ) : signupDone ? (
                  <div className="success-box">
                    Account created! Check <strong>{email}</strong> for a confirmation link before signing in.
                  </div>
                ) : (
                  <>
                    <h1 className="form-heading">Create account</h1>
                    <p className="form-sub">Join to access and contribute to the archive.</p>
                    <form onSubmit={handleSignUp}>
                      <div className="field">
                        <label className="label" htmlFor="name">Name</label>
                        <input id="name" className="input" type="text" placeholder="Your name"
                          value={displayName} onChange={e => setDisplayName(e.target.value)}
                          required autoComplete="name" />
                      </div>
                      <div className="field">
                        <label className="label" htmlFor="signup-email">Email</label>
                        <input id="signup-email" className="input" type="email" placeholder="your@email.com"
                          value={email} onChange={e => setEmail(e.target.value)}
                          required autoComplete="email" />
                      </div>
                      <div className="field">
                        <label className="label" htmlFor="signup-password">Password</label>
                        <input id="signup-password" className="input" type="password"
                          placeholder="min. 8 characters"
                          value={password} onChange={e => setPassword(e.target.value)}
                          required minLength={8} autoComplete="new-password" />
                      </div>
                      {error && <div className="error-box">{error}</div>}
                      <button className="btn" type="submit" disabled={loading}>
                        {loading ? 'Creating account…' : 'Create Account'}
                      </button>
                    </form>
                  </>
                )}
              </>
            )}

          </div>
        </div>
      </div>
    </>
  )
}
