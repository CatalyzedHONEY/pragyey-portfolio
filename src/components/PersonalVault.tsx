import { useEffect, useRef, useState } from 'react'
import { personalVaultData } from '../data/personalVault'
import { createAmbientSynth, type AmbientPlayer } from '../lib/ambientSynth'
import {
  closeVault,
  usePortfolioInteractive,
  type SecretId,
} from '../lib/portfolioState'

const SECRET_LABELS: Array<{ id: SecretId; label: string }> = [
  { id: '1729', label: 'Theorem 1729' },
  { id: 'blueprint', label: 'Blueprint Grid' },
  { id: 'terminal', label: 'Command Shell' },
  { id: 'lab', label: 'M&C Lab' },
  { id: 'vault', label: 'Personal Vault' },
]

export default function PersonalVault({
  standalone = false,
}: {
  standalone?: boolean
}) {
  const { vaultOpen, unlockedSecrets } = usePortfolioInteractive()
  const isOpen = standalone || vaultOpen

  const [fragmentIndex, setFragmentIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const synthRef = useRef<AmbientPlayer | null>(null)

  useEffect(() => {
    if (!isOpen) {
      synthRef.current?.stop()
      return
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !standalone) {
        closeVault()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      synthRef.current?.stop()
    }
  }, [isOpen, standalone])

  if (!isOpen) return null

  async function toggleSynth() {
    if (!synthRef.current) {
      synthRef.current = createAmbientSynth()
    }
    const next = await synthRef.current.toggle()
    setPlaying(next)
  }

  function nextFragment() {
    setFragmentIndex(
      (prev) => (prev + 1) % personalVaultData.randomness.length,
    )
  }

  function handleExit() {
    synthRef.current?.stop()
    setPlaying(false)
    if (standalone) {
      window.location.assign('/')
    } else {
      closeVault()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Personal Archive"
      className="fixed inset-0 z-[94] overflow-y-auto bg-[#070707]/98 px-6 py-10 text-[#f2f0eb] backdrop-blur-lg md:px-12"
    >
      <div className="mx-auto max-w-5xl">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#d6ad54]">
              {personalVaultData.codename} // PERSONAL ME
            </p>
            <h2 className="display-font mt-3 text-5xl leading-[0.9] md:text-7xl">
              {personalVaultData.headline}
              <span className="text-[#e5232d]">.</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/55">
              {personalVaultData.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleExit}
            className="border border-white/20 px-5 py-3 font-mono text-xs uppercase tracking-widest transition hover:border-[#e5232d] hover:text-[#e5232d]"
          >
            Close Vault ×
          </button>
        </header>

        {/* Secret Progress Strip */}
        <section className="mt-8 border border-white/10 bg-white/[0.02] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">
              Secrets Discovered ({unlockedSecrets.length}/
              {SECRET_LABELS.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {SECRET_LABELS.map((item) => {
                const found = unlockedSecrets.includes(item.id)
                return (
                  <span
                    key={item.id}
                    className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest ${
                      found
                        ? 'border-[#d6ad54]/60 bg-[#d6ad54]/10 text-[#d6ad54]'
                        : 'border-white/10 text-white/25'
                    }`}
                  >
                    {found ? '◆ ' : '◇ '}
                    {item.label}
                  </span>
                )
              })}
            </div>
          </div>
        </section>

        {/* 01 / Music Paradigm */}
        <section className="mt-10 border border-white/10 bg-white/[0.02] p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#e5232d]">
                01 / MUSIC PARADIGM
              </p>
              <p className="editorial-font mt-3 max-w-2xl text-2xl italic text-white/75">
                {personalVaultData.musicParadigm.statement}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void toggleSynth()}
              className={`border px-5 py-3 font-mono text-xs uppercase tracking-widest transition ${
                playing
                  ? 'border-[#d6ad54] bg-[#d6ad54]/15 text-[#d6ad54]'
                  : 'border-white/20 text-white/80 hover:border-[#e5232d] hover:text-white'
              }`}
            >
              {playing ? 'Pause Ambient Synth ■' : 'Play Focus Synth ▶'}
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {personalVaultData.musicParadigm.moods.map((mood) => (
              <div
                key={mood.code}
                className="border border-white/10 bg-black/35 p-5"
              >
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#d6ad54]">
                  {mood.code}
                </p>
                <h3 className="mt-3 text-base font-semibold text-white/90">
                  {mood.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] text-[#e5232d]">
                  {mood.frequency}
                </p>
                <p className="mt-3 text-xs leading-6 text-white/60">
                  {mood.vibe}
                </p>
                <p className="mt-2 text-xs text-white/40">{mood.notes}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 02 / Interests & Rabbit Holes */}
        <section className="mt-10">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#d6ad54]">
            02 / INTERESTS &amp; RABBIT HOLES
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {personalVaultData.interests.map((interest) => (
              <div
                key={interest.label}
                className="border border-white/10 bg-white/[0.02] p-5"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e5232d]">
                  {interest.tag}
                </span>
                <h3 className="mt-2 text-base font-semibold">
                  {interest.label}
                </h3>
                <p className="mt-2 text-xs leading-6 text-white/55">
                  {interest.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 03 / Randomness & Midnight Stats */}
        <section className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="border border-white/10 bg-white/[0.02] p-6">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#e5232d]">
                03 / UNFILTERED RANDOMNESS
              </p>
              <button
                type="button"
                onClick={nextFragment}
                className="border border-white/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-white/70 transition hover:border-[#d6ad54] hover:text-[#d6ad54]"
              >
                Draw another ↻
              </button>
            </div>

            <p className="editorial-font mt-6 text-2xl italic leading-relaxed text-white/85">
              &ldquo;{personalVaultData.randomness[fragmentIndex]}&rdquo;
            </p>
            <p className="mt-4 font-mono text-[10px] text-white/35">
              FRAGMENT {String(fragmentIndex + 1).padStart(2, '0')} /{' '}
              {String(personalVaultData.randomness.length).padStart(2, '0')}
            </p>
          </div>

          <div className="border border-white/10 bg-white/[0.02] p-6">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#d6ad54]">
              04 / TELEMETRY
            </p>
            <dl className="mt-5 space-y-3">
              {personalVaultData.midnightStats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center justify-between border-b border-white/10 pb-2 text-xs"
                >
                  <dt className="text-white/45">{stat.label}</dt>
                  <dd className="font-mono text-white/85">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </div>
  )
}
