
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePortfolioProfile } from '../hooks/usePortfolioData'
import { gsap } from '../lib/gsap'
import {
  setMathMode,
  toggleBlueprint,
  usePortfolioInteractive,
  type MathFieldMode,
} from '../lib/portfolioState'
import MathFieldCanvas from './MathFieldCanvas'

const FIELD_MODES: Array<{ id: MathFieldMode; label: string }> = [
  { id: 'lorenz', label: 'Lorenz' },
  { id: 'graph', label: 'Graph' },
  { id: 'fourier', label: 'Fourier' },
  { id: 'off', label: 'Off' },
]

function useIstClock() {
  const [time, setTime] = useState('')

  useEffect(() => {
    function update() {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date())
        setTime(formatted)
      } catch {
        setTime('')
      }
    }

    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  return time
}

function handleMagneticMove(event: React.MouseEvent<HTMLAnchorElement>) {
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 10
  const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 8
  el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`
}

function handleMagneticLeave(event: React.MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.style.transform = 'translate3d(0, 0, 0)'
}

export default function Hero() {
  const profile = usePortfolioProfile()
  const { mathMode } = usePortfolioInteractive()
  const istTime = useIstClock()
  const rootRef = useRef<HTMLElement>(null)

  const nameWords = profile.fullName.trim().split(/\s+/).filter(Boolean)
  const firstLine = nameWords[0] || profile.firstName
  const middleLine =
    nameWords.length > 2 ? nameWords.slice(1, -1).join(' ') : ''
  const finalLine =
    nameWords.length > 1 ? nameWords[nameWords.length - 1] : ''

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
        })

        tl.fromTo(
          '[data-hero="eyebrow"]',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
        )
          .fromTo(
            '[data-hero="line"]',
            { yPercent: 108 },
            { yPercent: 0, duration: 0.9, stagger: 0.12 },
            '-=0.25',
          )
          .fromTo(
            '[data-hero="copy"]',
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.08 },
            '-=0.4',
          )
          .fromTo(
            '[data-hero="cta"]',
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 },
            '-=0.35',
          )
          .fromTo(
            '[data-hero="portrait"]',
            { y: 36, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.05, ease: 'power2.out' },
            '-=0.85',
          )
          .fromTo(
            '[data-hero="scroll"]',
            { opacity: 0 },
            { opacity: 1, duration: 0.55 },
            '-=0.35',
          )
      })

      mm.add(
        '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        () => {
          gsap.to('[data-hero="parallax"]', {
            y: 64,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.7,
            },
          })
        },
      )
    }, root)

    return () => ctx.revert()
  }, [])

  function handleRedDotClick(event: React.MouseEvent<HTMLSpanElement>) {
    if (event.detail === 3) {
      toggleBlueprint()
    }
  }

  return (
    <section
      ref={rootRef}
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden border-b border-white/10 pb-20 pt-24"
    >
      {/* Interactive Mathematics & Computing Canvas */}
      <MathFieldCanvas />

      {/* Subtle vignette so typography stays sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_50%,rgba(9,9,9,0.55),rgba(9,9,9,0.92)_85%)]"
      />

      <div className="container relative z-10 grid min-h-[82vh] items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Text */}
        <div className="relative z-10 py-10 lg:py-16">
          <div
            data-hero="eyebrow"
            className="mb-8 flex flex-wrap items-center gap-4 text-xs font-semibold uppercase tracking-[0.35em] text-[#e5232d]"
          >
            <span>Mathematics × Technology × Intelligence</span>
            {istTime && (
              <span className="font-mono text-[10px] font-normal tabular-nums tracking-[0.2em] text-white/40">
                IST {istTime}
              </span>
            )}
          </div>

          <h1 className="display-font text-[clamp(4rem,10vw,9rem)] leading-[0.87] tracking-tight">
            <span className="block overflow-hidden">
              <span data-hero="line" className="block">
                {firstLine}
                {!middleLine && !finalLine && (
                  <span
                    onClick={handleRedDotClick}
                    className="text-[#e5232d]"
                  >
                    .
                  </span>
                )}
              </span>
            </span>
            {middleLine && (
              <span className="block overflow-hidden">
                <span data-hero="line" className="block">
                  {middleLine}
                </span>
              </span>
            )}
            {finalLine && (
              <span className="block overflow-hidden">
                <span data-hero="line" className="block">
                  {finalLine}
                  <span
                    onClick={handleRedDotClick}
                    className="text-[#e5232d]"
                  >
                    .
                  </span>
                </span>
              </span>
            )}
          </h1>

          <p
            data-hero="copy"
            className="mt-8 text-sm font-medium uppercase tracking-[0.2em] text-white/80"
          >
            {profile.role}
          </p>

          <p
            data-hero="copy"
            className="editorial-font mt-5 max-w-lg text-2xl italic text-white/65"
          >
            {profile.tagline}
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              data-hero="cta"
              href="#projects"
              onMouseMove={handleMagneticMove}
              onMouseLeave={handleMagneticLeave}
              className="bg-[#e5232d] px-8 py-4 text-xs font-semibold uppercase tracking-widest text-white transition-[background-color,color,transform] duration-200 hover:bg-white hover:text-black"
            >
              Explore Work ↗
            </a>

            <a
              data-hero="cta"
              href="#contact"
              onMouseMove={handleMagneticMove}
              onMouseLeave={handleMagneticLeave}
              className="border border-white/30 px-8 py-4 text-xs font-semibold uppercase tracking-widest transition-[border-color,color,transform] duration-200 hover:border-[#e5232d] hover:text-[#e5232d]"
            >
              Contact Me
            </a>

            <Link
              data-hero="cta"
              to="/personal"
              className="border border-[#d6ad54]/40 bg-[#d6ad54]/5 px-6 py-4 font-mono text-xs uppercase tracking-widest text-[#d6ad54] transition hover:border-[#d6ad54] hover:bg-[#d6ad54] hover:text-black"
            >
              ✦ Alter Ego
            </Link>
          </div>

          {/* Minimal interactive math field switcher */}
          <div className="mt-10 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
            <span className="mr-1 text-[#d6ad54]">λ Field:</span>
            {FIELD_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setMathMode(mode.id)}
                className={`border px-2.5 py-1 transition ${
                  mathMode === mode.id
                    ? 'border-[#e5232d]/70 bg-[#e5232d]/10 text-white'
                    : 'border-white/10 text-white/45 hover:border-white/30 hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Portrait */}
        <div className="relative mx-auto flex w-full max-w-[540px] flex-col items-center justify-end lg:items-end">
          <p
            data-hero="parallax"
            className="mb-4 hidden self-end font-mono text-[10px] uppercase tracking-[0.3em] text-white/35 md:block"
          >
            INDEPENDENT THINKER / FUTURE BUILDER
          </p>

          <div className="relative flex w-full items-end justify-center">
            <div
              data-hero="parallax"
              className="absolute bottom-10 h-[65%] w-[75%] bg-[#e5232d]/10 blur-3xl"
            />

            {profile.portrait ? (
              <img
                data-hero="portrait"
                src={profile.portrait}
                alt={profile.fullName}
                className="relative z-10 max-h-[72vh] w-auto max-w-full object-contain object-bottom"
              />
            ) : (
              <div
                data-hero="portrait"
                className="relative z-10 h-[52vh] w-72"
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      </div>

      <div
        data-hero="scroll"
        className="pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 text-[10px] uppercase tracking-[0.35em] text-white/40 lg:block"
      >
        Scroll to explore ↓
      </div>
    </section>
  )
}
