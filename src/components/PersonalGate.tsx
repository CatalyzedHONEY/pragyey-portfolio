import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { usePortfolioProfile } from '../hooks/usePortfolioData'
import type { PersonalSettingsData } from '../hooks/usePersonalParadigm'
import { showToast } from '../lib/portfolioState'

interface PersonalGateProps {
  settings: PersonalSettingsData
  passkeyRequired: boolean
  serverHasPasskey: boolean
  onUnlock: () => void
}

export default function PersonalGate({
  settings,
  passkeyRequired,
  serverHasPasskey,
  onUnlock,
}: PersonalGateProps) {
  const profile = usePortfolioProfile()
  const [passkey, setPasskey] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [requestSent, setRequestSent] = useState(false)

  const strictLock = passkeyRequired && serverHasPasskey

  async function handlePasskeySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const res = await fetch('/api/personal-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ passkey }),
      })

      const isJson = res.headers
        .get('content-type')
        ?.includes('application/json')

      if (!isJson) {
        setError('Passkey verification requires the live deployment or vercel dev.')
        return
      }

      const payload = (await res.json()) as {
        authorized?: boolean
        error?: string
      }

      if (!res.ok || !payload.authorized) {
        setError(payload.error || 'Access denied.')
        return
      }

      onUnlock()
    } catch {
      setError('Unable to verify right now. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleRequestPermission() {
    const requestText = `Hey ${profile.firstName}, I'd love permission to enter your Personal Paradigm on ${window.location.origin}/personal.`

    if (profile.email) {
      const subject = encodeURIComponent(
        'Permission Request: Personal Paradigm',
      )
      const body = encodeURIComponent(requestText)
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
    } else if (navigator.clipboard) {
      void navigator.clipboard.writeText(requestText)
    }

    setRequestSent(true)
    showToast(
      profile.email
        ? `Opening permission request to ${profile.email}`
        : 'Permission request note copied to clipboard',
      'gold',
      3000,
    )
  }

  return (
    <main className="relative z-10 flex min-h-screen items-center justify-center px-6 py-16 text-[#f5f3ff]">
      <div className="w-full max-w-2xl border border-white/15 bg-[#090912]/80 p-8 shadow-[0_0_90px_rgba(139,92,246,0.22)] backdrop-blur-2xl md:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#ccff00]">
            {settings.gateTitle}
          </span>
          <Link
            to="/"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/55 transition hover:text-white"
          >
            ← Back to Portfolio
          </Link>
        </div>

        <h1 className="artist-display mt-8 text-4xl font-extrabold leading-[0.95] tracking-tight md:text-6xl">
          NOT THE
          <span className="bg-gradient-to-r from-[#ff3b6b] via-[#8b5cf6] to-[#00d4ff] bg-clip-text text-transparent">
            {' '}
            RESUME.
          </span>
        </h1>

        <p className="editorial-font mt-6 text-2xl italic leading-relaxed text-white/85">
          {settings.gateMessage}
        </p>

        <div className="mt-6 border-l-2 border-[#ff3b6b] bg-white/[0.03] px-5 py-4">
          <p className="font-mono text-xs leading-6 text-white/65">
            {settings.permissionContactNote}
          </p>
        </div>

        {strictLock ? (
          <form onSubmit={handlePasskeySubmit} className="mt-8 space-y-4">
            <label
              htmlFor="paradigm-passkey"
              className="block font-mono text-[11px] uppercase tracking-[0.22em] text-white/60"
            >
              Enter Paradigm Passkey
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="paradigm-passkey"
                type="password"
                required
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="Passkey from Pragyey..."
                className="flex-1 border border-white/20 bg-black/50 px-4 py-3.5 font-mono text-sm text-white placeholder-white/30 outline-none transition focus:border-[#8b5cf6]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-gradient-to-r from-[#ff3b6b] to-[#8b5cf6] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? 'Checking...' : 'Unlock ✦'}
              </button>
            </div>
            {error && (
              <p role="alert" className="font-mono text-xs text-[#ff4d6d]">
                {error}
              </p>
            )}
          </form>
        ) : (
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onUnlock}
              className="bg-gradient-to-r from-[#ff3b6b] via-[#8b5cf6] to-[#00d4ff] px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white shadow-[0_0_30px_rgba(139,92,246,0.4)] transition hover:scale-[1.02]"
            >
              I Respect the Space — Enter Paradigm ✦
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <button
            type="button"
            onClick={handleRequestPermission}
            className="border border-white/20 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ccff00] transition hover:border-[#ccff00] hover:bg-[#ccff00]/10"
          >
            {requestSent
              ? 'Permission Request Ready ✓'
              : 'Ask Pragyey for Permission ↗'}
          </button>

          <div className="flex flex-wrap gap-4 font-mono text-[11px] uppercase tracking-widest text-white/45">
            {profile.linkedin && (
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                LinkedIn ↗
              </a>
            )}
            {profile.github && (
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                GitHub ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
