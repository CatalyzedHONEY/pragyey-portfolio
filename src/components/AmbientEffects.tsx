import { useEffect, useRef, useState } from 'react'
import {
  openVault,
  setCommandOpen,
  toggleFirstPrinciples,
  usePortfolioInteractive,
} from '../lib/portfolioState'

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]

const EQUATIONS = [
  { text: 'e^(iπ) + 1 = 0', top: '16%', left: '7%' },
  { text: '1729 = 1³ + 12³ = 9³ + 10³', top: '28%', right: '8%' },
  { text: 'dx/dt = σ(y − x)', top: '48%', left: '5%' },
  { text: 'det(A − λI) = 0', top: '64%', right: '7%' },
  { text: '∇θ J(θ) → 0', top: '80%', left: '10%' },
  { text: 'H(X) = −∑ p(x) log₂ p(x)', top: '38%', right: '14%' },
]

function isEditableElement(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  )
}

export default function AmbientEffects() {
  const { firstPrinciples, blueprint, toast, commandOpen } =
    usePortfolioInteractive()

  const spotlightRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const [pointerActive, setPointerActive] = useState(false)
  const [hoverInteractive, setHoverInteractive] = useState(false)

  // Global keyboard shortcuts & hidden secret sequences
  useEffect(() => {
    let charBuffer = ''
    let konamiIndex = 0

    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(!commandOpen)
        return
      }

      if (isEditableElement(event.target) || commandOpen) return

      const normalizedKey =
        event.key.length === 1 ? event.key.toLowerCase() : event.key

      if (normalizedKey === KONAMI_SEQUENCE[konamiIndex]) {
        konamiIndex += 1
        if (konamiIndex === KONAMI_SEQUENCE.length) {
          konamiIndex = 0
          toggleFirstPrinciples()
        }
      } else {
        konamiIndex = normalizedKey === KONAMI_SEQUENCE[0] ? 1 : 0
      }

      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
        charBuffer = (charBuffer + event.key.toLowerCase()).slice(-16)

        if (charBuffer.endsWith('1729')) {
          charBuffer = ''
          toggleFirstPrinciples()
        } else if (
          charBuffer.endsWith('honey') ||
          charBuffer.endsWith('catalyst')
        ) {
          charBuffer = ''
          openVault()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [commandOpen])

  // Fine-pointer cursor ring & ambient radial spotlight
  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (!finePointer) return

    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 2
    let ringX = targetX
    let ringY = targetY
    let frameId = 0
    let active = false

    function tick() {
      ringX += (targetX - ringX) * 0.22
      ringY += (targetY - ringY) * 0.22

      if (spotlightRef.current) {
        spotlightRef.current.style.setProperty('--mx', `${targetX}px`)
        spotlightRef.current.style.setProperty('--my', `${targetY}px`)
      }

      if (!reducedMotion && ringRef.current && dotRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`
      }

      frameId = window.requestAnimationFrame(tick)
    }

    function onPointerMove(event: PointerEvent) {
      targetX = event.clientX
      targetY = event.clientY
      if (!active) {
        active = true
        ringX = targetX
        ringY = targetY
        setPointerActive(true)
      }

      const target = event.target as HTMLElement | null
      const interactive = Boolean(
        target?.closest('a, button, [role="button"], [data-interactive]'),
      )
      setHoverInteractive(interactive)
    }

    function onPointerLeave() {
      active = false
      setPointerActive(false)
    }

    frameId = window.requestAnimationFrame(tick)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('mouseleave', onPointerLeave)

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('mouseleave', onPointerLeave)
    }
  }, [])

  return (
    <>
      {/* Subtle editorial film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] opacity-[0.032] mix-blend-overlay"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
        }}
      />

      {/* Cursor-reactive subtle radial spotlight */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] transition-opacity duration-500"
        style={{
          opacity: pointerActive ? 1 : 0,
          background: blueprint
            ? 'radial-gradient(560px circle at var(--mx, 50%) var(--my, 50%), rgba(214, 173, 84, 0.065), transparent 68%)'
            : 'radial-gradient(560px circle at var(--mx, 50%) var(--my, 50%), rgba(229, 35, 45, 0.06), transparent 68%)',
        }}
      />

      {/* Custom minimal cursor ring (desktop fine pointer) */}
      {pointerActive && (
        <>
          <div
            ref={ringRef}
            aria-hidden="true"
            className={`pointer-events-none fixed left-0 top-0 z-[90] hidden rounded-full border transition-[width,height,border-color,background-color] duration-200 md:block ${
              hoverInteractive
                ? blueprint
                  ? 'h-10 w-10 border-[#d6ad54]/80 bg-[#d6ad54]/10'
                  : 'h-10 w-10 border-[#e5232d]/80 bg-[#e5232d]/10'
                : 'h-6 w-6 border-white/30'
            }`}
          />
          <div
            ref={dotRef}
            aria-hidden="true"
            className={`pointer-events-none fixed left-0 top-0 z-[90] hidden h-1.5 w-1.5 rounded-full md:block ${
              blueprint ? 'bg-[#d6ad54]' : 'bg-[#e5232d]'
            }`}
          />
        </>
      )}

      {/* Theorem 1729 / First Principles background overlay */}
      {firstPrinciples && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[15] overflow-hidden"
          >
            {EQUATIONS.map((eq) => (
              <span
                key={eq.text}
                style={{ top: eq.top, left: eq.left, right: eq.right }}
                className="editorial-font absolute text-sm italic tracking-wider text-[#d6ad54]/30 md:text-lg"
              >
                {eq.text}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => toggleFirstPrinciples(false)}
            className="fixed bottom-6 left-6 z-[70] border border-[#d6ad54]/50 bg-[#0d0d0d]/90 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#d6ad54] backdrop-blur-md transition hover:border-[#d6ad54] hover:text-white"
          >
            THEOREM 1729 ACTIVE · EXIT ×
          </button>
        </>
      )}

      {/* Blueprint badge */}
      {blueprint && (
        <div className="fixed left-6 top-24 z-[70] border border-[#d6ad54]/50 bg-[#0d0d0d]/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#d6ad54] backdrop-blur-md">
          BLUEPRINT GRID // ON
        </div>
      )}

      {/* Editorial micro-toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 right-6 z-[95] border bg-[#111111]/95 px-4 py-3 font-mono text-xs tracking-wide text-[#f2f0eb] shadow-2xl backdrop-blur-md ${
            toast.accent === 'gold'
              ? 'border-white/15 border-l-2 border-l-[#d6ad54]'
              : 'border-white/15 border-l-2 border-l-[#e5232d]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </>
  )
}
