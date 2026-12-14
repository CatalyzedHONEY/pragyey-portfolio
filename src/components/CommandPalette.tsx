import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePortfolioProfile } from '../hooks/usePortfolioData'
import {
  openVault,
  setCommandOpen,
  setMathMode,
  showToast,
  toggleBlueprint,
  toggleFirstPrinciples,
  usePortfolioInteractive,
  type MathFieldMode,
} from '../lib/portfolioState'

interface QuickAction {
  id: string
  label: string
  hint: string
  keywords: string
  run: () => void
}

function factorize(n: number): number[] {
  const factors: number[] = []
  let num = n
  for (let d = 2; d * d <= num; d += 1) {
    while (num % d === 0) {
      factors.push(d)
      num /= d
    }
  }
  if (num > 1) factors.push(num)
  return factors
}

function fastFibonacci(n: number): bigint {
  function fibPair(k: number): [bigint, bigint] {
    if (k === 0) return [0n, 1n]
    const [a, b] = fibPair(k >> 1)
    const c = a * (2n * b - a)
    const d = a * a + b * b
    return (k & 1) === 0 ? [c, d] : [d, c + d]
  }
  return fibPair(n)[0]
}

function randomEigenSummary() {
  const a = Math.floor(Math.random() * 9) - 4
  const b = Math.floor(Math.random() * 9) - 4
  const c = Math.floor(Math.random() * 9) - 4
  const d = Math.floor(Math.random() * 9) - 4
  const trace = a + d
  const det = a * d - b * c
  const disc = trace * trace - 4 * det

  let eigText: string
  if (disc >= 0) {
    const root = Math.sqrt(disc)
    const l1 = ((trace + root) / 2).toFixed(2)
    const l2 = ((trace - root) / 2).toFixed(2)
    eigText = `λ₁ = ${l1}, λ₂ = ${l2}`
  } else {
    const real = (trace / 2).toFixed(2)
    const imag = (Math.sqrt(-disc) / 2).toFixed(2)
    eigText = `λ = ${real} ± ${imag}i`
  }

  return `A = [[${a}, ${b}], [${c}, ${d}]] | tr=${trace}, det=${det} | ${eigText}`
}

export default function CommandPalette() {
  const { commandOpen, mathMode, blueprint, firstPrinciples } =
    usePortfolioInteractive()
  const profile = usePortfolioProfile()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [cliOutput, setCliOutput] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!commandOpen) return

    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 20)

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setCommandOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [commandOpen])

  function jumpToSection(hash: string) {
    setCommandOpen(false)
    if (window.location.pathname !== '/') {
      navigate('/')
      window.setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
      }, 120)
      return
    }
    document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
  }

  function switchField(mode: MathFieldMode) {
    setMathMode(mode)
    showToast(`Hero field: ${mode.toUpperCase()}`, 'red', 1800)
    setCommandOpen(false)
  }

  const actions = useMemo<QuickAction[]>(
    () => [
      {
        id: 'about',
        label: '01 / Jump to About',
        hint: '#about',
        keywords: 'about bio intro',
        run: () => jumpToSection('#about'),
      },
      {
        id: 'education',
        label: '02 / Jump to Education',
        hint: '#education',
        keywords: 'education mits iit madras',
        run: () => jumpToSection('#education'),
      },
      {
        id: 'experience',
        label: '03 / Jump to Experience',
        hint: '#experience',
        keywords: 'experience work role',
        run: () => jumpToSection('#experience'),
      },
      {
        id: 'skills',
        label: '04 / Jump to Skills',
        hint: '#skills',
        keywords: 'skills stack languages',
        run: () => jumpToSection('#skills'),
      },
      {
        id: 'projects',
        label: '05 / Jump to Projects',
        hint: '#projects',
        keywords: 'projects arvyn work',
        run: () => jumpToSection('#projects'),
      },
      {
        id: 'contact',
        label: '07 / Jump to Contact',
        hint: '#contact',
        keywords: 'contact email links',
        run: () => jumpToSection('#contact'),
      },
      {
        id: 'copy-email',
        label: 'Copy Contact Email',
        hint: profile.email || 'Not set',
        keywords: 'copy email mailto',
        run: () => {
          if (!profile.email) {
            showToast('Email not published yet')
            return
          }
          void navigator.clipboard?.writeText(profile.email)
          showToast(`Copied ${profile.email}`)
          setCommandOpen(false)
        },
      },
      {
        id: 'field-lorenz',
        label: 'Field: Lorenz Attractor',
        hint: mathMode === 'lorenz' ? 'ACTIVE' : 'CHAOS',
        keywords: 'math canvas lorenz chaos attractor',
        run: () => switchField('lorenz'),
      },
      {
        id: 'field-graph',
        label: 'Field: Graph Lattice',
        hint: mathMode === 'graph' ? 'ACTIVE' : 'NETWORK',
        keywords: 'math canvas graph nodes',
        run: () => switchField('graph'),
      },
      {
        id: 'field-fourier',
        label: 'Field: Fourier Epicycles',
        hint: mathMode === 'fourier' ? 'ACTIVE' : 'HARMONIC',
        keywords: 'math canvas fourier epicycle',
        run: () => switchField('fourier'),
      },
      {
        id: 'field-off',
        label: 'Field: Minimal Void',
        hint: mathMode === 'off' ? 'ACTIVE' : 'OFF',
        keywords: 'math canvas off minimal',
        run: () => switchField('off'),
      },
      {
        id: 'personal',
        label: '✦ Enter Personal Paradigm (Alter Ego)',
        hint: '/personal',
        keywords: 'personal spotify movies gym blogs photos alter ego secret',
        run: () => {
          setCommandOpen(false)
          navigate('/personal')
        },
      },
      {
        id: 'lab',
        label: 'Open M&C Algorithm & Chaos Lab',
        hint: '/lab',
        keywords: 'lab astar bfs pathfinding lorenz playground',
        run: () => {
          setCommandOpen(false)
          navigate('/lab')
        },
      },
      {
        id: 'blueprint',
        label: 'Toggle Editorial Blueprint Mode',
        hint: blueprint ? 'ON' : 'OFF',
        keywords: 'blueprint grid wireframe secret',
        run: () => {
          toggleBlueprint()
          setCommandOpen(false)
        },
      },
      {
        id: '1729',
        label: 'Toggle Theorem 1729 (First Principles)',
        hint: firstPrinciples ? 'ON' : 'OFF',
        keywords: '1729 ramanujan equations konami',
        run: () => {
          toggleFirstPrinciples()
          setCommandOpen(false)
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile.email, mathMode, blueprint, firstPrinciples],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return actions
    return actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.includes(q) ||
        item.hint.toLowerCase().includes(q),
    )
  }, [actions, query])

  function executeCommand(raw: string) {
    const trimmed = raw.trim()
    if (!trimmed) return
    const [cmd, ...args] = trimmed.split(/\s+/)
    const lower = cmd.toLowerCase()
    const fullLower = trimmed.toLowerCase()

    if (lower === 'help' || lower === '?') {
      setCliOutput([
        'Commands: whoami | prime <n> | fib <n> | eigen | 1729 | chaos | lab | cat manifesto.txt | sudo hire | ls -la',
      ])
      return
    }

    if (lower === 'whoami') {
      setCliOutput([
        `${profile.fullName} — ${profile.role}`,
        'B.Tech Mathematics & Computing @ MITS · BS Data Science @ IIT Madras',
      ])
      return
    }

    if (lower === 'prime') {
      const n = Number.parseInt(args[0] ?? '', 10)
      if (!Number.isFinite(n) || n < 2 || n > 1e12) {
        setCliOutput(['Usage: prime <integer between 2 and 10^12>'])
        return
      }
      const factors = factorize(n)
      const isPrime = factors.length === 1
      setCliOutput([
        isPrime
          ? `${n} is PRIME.`
          : `${n} is COMPOSITE -> ${factors.join(' × ')}`,
      ])
      return
    }

    if (lower === 'fib') {
      const n = Number.parseInt(args[0] ?? '', 10)
      if (!Number.isFinite(n) || n < 0 || n > 200) {
        setCliOutput(['Usage: fib <integer 0..200> (computed in O(log n))'])
        return
      }
      setCliOutput([`F(${n}) = ${fastFibonacci(n).toString()}`])
      return
    }

    if (lower === 'eigen') {
      setCliOutput([randomEigenSummary()])
      return
    }

    if (fullLower === '1729' || lower === 'taxicab') {
      setCliOutput(['1729 = 1³ + 12³ = 9³ + 10³ (Ramanujan-Hardy)'])
      toggleFirstPrinciples(true)
      return
    }

    if (lower === 'chaos') {
      setMathMode('lorenz')
      setCliOutput(['Hero field set to Lorenz Strange Attractor (σ=10, ρ=28, β=8/3).'])
      return
    }

    if (lower === 'lab') {
      setCommandOpen(false)
      navigate('/lab')
      return
    }

    if (fullLower === 'cat manifesto.txt') {
      setCliOutput([
        '"I don\'t ship black boxes. Whatever I build, I understand from first principles."',
      ])
      return
    }

    if (fullLower === 'sudo hire') {
      if (profile.email) {
        void navigator.clipboard?.writeText(profile.email)
      }
      setCliOutput([
        `Access granted. ${profile.email ? `Email (${profile.email}) copied to clipboard.` : 'Jumping to Contact.'}`,
      ])
      window.setTimeout(() => jumpToSection('#contact'), 650)
      return
    }

    if (fullLower === 'ls -la' || fullLower === 'ls') {
      setCliOutput([
        'drwxr-xr-x  about  education  experience  skills  projects  lab',
        '-rw-------  .vault   [clue: whisper "Catalyzed_____" or triple-tap ×]',
      ])
      return
    }

    if (
      fullLower === 'cd .vault' ||
      fullLower === 'open .vault' ||
      fullLower === 'sudo honey' ||
      lower === 'honey' ||
      lower === 'catalyst'
    ) {
      openVault()
      return
    }

    if (filtered[0]) {
      filtered[0].run()
      return
    }

    setCliOutput([`Unknown command "${trimmed}". Type "help" for M&C commands.`])
  }

  if (!commandOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-[92] flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-sm"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden border border-white/15 bg-[#0e0e0e] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            executeCommand(query)
          }}
          className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5"
        >
          <span className="font-mono text-xs text-[#e5232d]">λ&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder='Search actions or run M&C commands ("help", "prime 97", "fib 50", "eigen")...'
            className="w-full bg-transparent font-mono text-xs text-[#f2f0eb] placeholder-white/35 outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            className="border border-white/15 px-2 py-0.5 font-mono text-[10px] text-white/50 transition hover:text-white"
          >
            ESC
          </button>
        </form>

        {cliOutput.length > 0 && (
          <div className="border-b border-white/10 bg-black/50 px-4 py-3 font-mono text-xs text-[#d6ad54]">
            {cliOutput.map((line) => (
              <p key={line} className="leading-6">
                {line}
              </p>
            ))}
          </div>
        )}

        <div className="max-h-80 overflow-y-auto py-2">
          {filtered.length > 0 ? (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.run}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left transition hover:bg-white/[0.05]"
              >
                <span className="text-xs text-white/85">{item.label}</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">
                  {item.hint}
                </span>
              </button>
            ))
          ) : (
            <p className="px-4 py-4 font-mono text-xs text-white/45">
              Press Enter to run as command, or type &quot;help&quot;.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-2.5 font-mono text-[10px] text-white/35">
          <span>ENTER to run · ESC to close</span>
          <span>TIP: try &quot;help&quot; or &quot;ls -la&quot;</span>
        </div>
      </div>
    </div>
  )
}
