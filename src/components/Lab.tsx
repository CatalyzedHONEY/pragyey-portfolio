import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { unlockSecret } from '../lib/portfolioState'

type GridCell = 'empty' | 'wall' | 'start' | 'end' | 'visited' | 'path'
type Algorithm = 'astar' | 'dijkstra' | 'bfs'

const ROWS = 14
const COLS = 24
const START: [number, number] = [2, 2]
const END: [number, number] = [11, 21]

function createInitialGrid(): GridCell[][] {
  const grid: GridCell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => 'empty'),
  )
  grid[START[0]][START[1]] = 'start'
  grid[END[0]][END[1]] = 'end'

  // Seed a clean initial maze obstacle
  for (let r = 1; r < 10; r += 1) {
    if (r !== 5) grid[r][8] = 'wall'
  }
  for (let r = 4; r < 13; r += 1) {
    if (r !== 9) grid[r][15] = 'wall'
  }

  return grid
}

function keyOf(r: number, c: number) {
  return `${r},${c}`
}

export default function Lab() {
  const [tab, setTab] = useState<'path' | 'chaos'>('path')

  // Pathfinding state
  const [grid, setGrid] = useState<GridCell[][]>(() => createInitialGrid())
  const [algo, setAlgo] = useState<Algorithm>('astar')
  const [running, setRunning] = useState(false)
  const [stats, setStats] = useState('Click cells to toggle walls, then run.')
  const timersRef = useRef<number[]>([])

  // Lorenz explorer state
  const [sigma, setSigma] = useState(10)
  const [rho, setRho] = useState(28)
  const [beta, setBeta] = useState(2.67)
  const chaosCanvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    unlockSecret('lab')
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  function clearTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }

  function clearSearchMarks(source: GridCell[][]) {
    return source.map((row) =>
      row.map((cell) =>
        cell === 'visited' || cell === 'path' ? 'empty' : cell,
      ),
    )
  }

  function toggleWall(r: number, c: number) {
    if (running) return
    setGrid((prev) => {
      const next = clearSearchMarks(prev)
      const cell = next[r][c]
      if (cell === 'start' || cell === 'end') return next
      next[r][c] = cell === 'wall' ? 'empty' : 'wall'
      return next
    })
  }

  function runSearch() {
    if (running) return
    clearTimers()
    const clean = clearSearchMarks(grid)
    setGrid(clean)
    setRunning(true)

    const visitedOrder: Array<[number, number]> = []
    const parent = new Map<string, [number, number]>()
    const dist = new Map<string, number>()
    const seen = new Set<string>()

    const startKey = keyOf(START[0], START[1])
    const endKey = keyOf(END[0], END[1])
    dist.set(startKey, 0)

    const frontier: Array<{ r: number; c: number; priority: number }> = [
      { r: START[0], c: START[1], priority: 0 },
    ]

    let found = false
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]

    while (frontier.length > 0) {
      if (algo !== 'bfs') {
        frontier.sort((a, b) => a.priority - b.priority)
      }
      const current = frontier.shift()!
      const cKey = keyOf(current.r, current.c)
      if (seen.has(cKey)) continue
      seen.add(cKey)

      if (cKey !== startKey && cKey !== endKey) {
        visitedOrder.push([current.r, current.c])
      }

      if (cKey === endKey) {
        found = true
        break
      }

      const currentDist = dist.get(cKey) ?? 0
      for (const [dr, dc] of dirs) {
        const nr = current.r + dr
        const nc = current.c + dc
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue
        if (clean[nr][nc] === 'wall') continue

        const nKey = keyOf(nr, nc)
        const nextDist = currentDist + 1
        if (nextDist < (dist.get(nKey) ?? Infinity)) {
          dist.set(nKey, nextDist)
          parent.set(nKey, [current.r, current.c])
          const heuristic =
            algo === 'astar'
              ? Math.abs(nr - END[0]) + Math.abs(nc - END[1])
              : 0
          frontier.push({ r: nr, c: nc, priority: nextDist + heuristic })
        }
      }
    }

    const pathCells: Array<[number, number]> = []
    if (found) {
      let cur: [number, number] | undefined = parent.get(endKey)
      while (cur && keyOf(cur[0], cur[1]) !== startKey) {
        pathCells.push(cur)
        cur = parent.get(keyOf(cur[0], cur[1]))
      }
      pathCells.reverse()
    }

    visitedOrder.forEach(([r, c], idx) => {
      const id = window.setTimeout(() => {
        setGrid((prev) => {
          const next = prev.map((row) => [...row])
          if (next[r][c] === 'empty') next[r][c] = 'visited'
          return next
        })
      }, idx * 8)
      timersRef.current.push(id)
    })

    const baseDelay = visitedOrder.length * 8
    pathCells.forEach(([r, c], idx) => {
      const id = window.setTimeout(() => {
        setGrid((prev) => {
          const next = prev.map((row) => [...row])
          if (next[r][c] !== 'start' && next[r][c] !== 'end') {
            next[r][c] = 'path'
          }
          return next
        })
      }, baseDelay + idx * 18)
      timersRef.current.push(id)
    })

    const finishId = window.setTimeout(() => {
      setRunning(false)
      setStats(
        found
          ? `${algo.toUpperCase()} visited ${visitedOrder.length} cells · shortest path ${pathCells.length + 1} steps.`
          : `${algo.toUpperCase()} visited ${visitedOrder.length} cells · no path exists.`,
      )
    }, baseDelay + pathCells.length * 18 + 20)
    timersRef.current.push(finishId)
  }

  // Lorenz Canvas effect
  useEffect(() => {
    if (tab !== 'chaos') return
    const canvas = chaosCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let x = 0.1
    let y = 0
    let z = 0
    let angle = 0.4
    let frameId = 0
    const points: Array<{ x: number; y: number; z: number }> = []

    function render() {
      const width = canvas!.width
      const height = canvas!.height
      const dt = 0.0055

      for (let i = 0; i < 3; i += 1) {
        const dx = sigma * (y - x)
        const dy = x * (rho - z) - y
        const dz = x * y - beta * z
        x += dx * dt
        y += dy * dt
        z += dz * dt
        points.push({ x, y, z })
        if (points.length > 900) points.shift()
      }

      angle += 0.004
      const cosY = Math.cos(angle)
      const sinY = Math.sin(angle)
      const scale = Math.min(width, height) / 55

      ctx!.fillStyle = 'rgba(9, 9, 9, 0.25)'
      ctx!.fillRect(0, 0, width, height)

      for (let i = 1; i < points.length; i += 1) {
        const p0 = points[i - 1]
        const p1 = points[i]
        const t = i / points.length
        ctx!.beginPath()
        ctx!.moveTo(
          width / 2 + (p0.x * cosY - (p0.z - 25) * sinY) * scale,
          height / 2 + p0.y * scale,
        )
        ctx!.lineTo(
          width / 2 + (p1.x * cosY - (p1.z - 25) * sinY) * scale,
          height / 2 + p1.y * scale,
        )
        ctx!.strokeStyle =
          t > 0.7
            ? `rgba(229, 35, 45, ${t * 0.9})`
            : `rgba(214, 173, 84, ${t * 0.45})`
        ctx!.lineWidth = 1.4
        ctx!.stroke()
      }

      frameId = window.requestAnimationFrame(render)
    }

    ctx.fillStyle = '#090909'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    frameId = window.requestAnimationFrame(render)

    return () => window.cancelAnimationFrame(frameId)
  }, [tab, sigma, rho, beta])

  return (
    <main className="min-h-screen bg-[#090909] px-6 py-10 text-[#f2f0eb] md:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#e5232d]">
              MATHEMATICS &amp; COMPUTING // SANDBOX
            </p>
            <h1 className="display-font mt-3 text-4xl md:text-6xl">
              PKG / LAB<span className="text-[#e5232d]">.</span>
            </h1>
          </div>

          <Link
            to="/"
            className="border border-white/20 px-5 py-3 text-xs uppercase tracking-widest transition hover:border-[#e5232d] hover:text-[#e5232d]"
          >
            ← Return to portfolio
          </Link>
        </header>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTab('path')}
            className={`border px-5 py-2.5 font-mono text-xs uppercase tracking-widest transition ${
              tab === 'path'
                ? 'border-[#e5232d] bg-[#e5232d] text-white'
                : 'border-white/15 text-white/60 hover:text-white'
            }`}
          >
            01 / Pathfinding (A* · Dijkstra · BFS)
          </button>
          <button
            type="button"
            onClick={() => setTab('chaos')}
            className={`border px-5 py-2.5 font-mono text-xs uppercase tracking-widest transition ${
              tab === 'chaos'
                ? 'border-[#e5232d] bg-[#e5232d] text-white'
                : 'border-white/15 text-white/60 hover:text-white'
            }`}
          >
            02 / Lorenz Strange Attractor
          </button>
        </div>

        {tab === 'path' ? (
          <section className="mt-8 border border-white/10 bg-white/[0.02] p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {(['astar', 'dijkstra', 'bfs'] as Algorithm[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={running}
                    onClick={() => setAlgo(item)}
                    className={`border px-3.5 py-2 font-mono text-[11px] uppercase tracking-widest ${
                      algo === item
                        ? 'border-[#d6ad54] text-[#d6ad54]'
                        : 'border-white/15 text-white/55 hover:text-white'
                    }`}
                  >
                    {item === 'astar' ? 'A* Search' : item.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={running}
                  onClick={runSearch}
                  className="bg-[#e5232d] px-5 py-2 font-mono text-xs uppercase tracking-widest text-white transition hover:bg-white hover:text-black disabled:opacity-50"
                >
                  {running ? 'Running...' : 'Run Search ▶'}
                </button>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => {
                    clearTimers()
                    setGrid(createInitialGrid())
                    setStats('Reset grid.')
                  }}
                  className="border border-white/20 px-4 py-2 font-mono text-xs uppercase tracking-widest text-white/70 hover:text-white"
                >
                  Reset
                </button>
              </div>
            </div>

            <p className="mb-4 font-mono text-xs text-[#d6ad54]">{stats}</p>

            <div
              className="grid gap-1 overflow-x-auto"
              style={{ gridTemplateColumns: `repeat(${COLS}, minmax(18px, 1fr))` }}
            >
              {grid.map((row, r) =>
                row.map((cell, c) => {
                  let bg = 'bg-white/[0.03] hover:bg-white/15'
                  if (cell === 'wall') bg = 'bg-white/80'
                  else if (cell === 'start') bg = 'bg-emerald-500'
                  else if (cell === 'end') bg = 'bg-[#e5232d]'
                  else if (cell === 'visited') bg = 'bg-[#d6ad54]/30'
                  else if (cell === 'path') bg = 'bg-[#d6ad54]'

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      aria-label={`Grid cell ${r},${c} ${cell}`}
                      onClick={() => toggleWall(r, c)}
                      className={`aspect-square border border-white/[0.06] transition-colors duration-150 ${bg}`}
                    />
                  )
                }),
              )}
            </div>
          </section>
        ) : (
          <section className="mt-8 grid gap-8 border border-white/10 bg-white/[0.02] p-6 lg:grid-cols-[280px_1fr]">
            <div className="space-y-6">
              <div>
                <p className="font-mono text-xs text-[#d6ad54]">
                  DIFFERENTIAL SYSTEM
                </p>
                <p className="editorial-font mt-2 text-lg italic text-white/70">
                  dx/dt = σ(y − x), dy/dt = x(ρ − z) − y, dz/dt = xy − βz
                </p>
              </div>

              <label className="block font-mono text-xs text-white/70">
                σ (Sigma): {sigma.toFixed(1)}
                <input
                  type="range"
                  min="4"
                  max="20"
                  step="0.5"
                  value={sigma}
                  onChange={(e) => setSigma(Number(e.target.value))}
                  className="mt-2 w-full accent-[#e5232d]"
                />
              </label>

              <label className="block font-mono text-xs text-white/70">
                ρ (Rho): {rho.toFixed(1)}
                <input
                  type="range"
                  min="10"
                  max="42"
                  step="0.5"
                  value={rho}
                  onChange={(e) => setRho(Number(e.target.value))}
                  className="mt-2 w-full accent-[#e5232d]"
                />
              </label>

              <label className="block font-mono text-xs text-white/70">
                β (Beta): {beta.toFixed(2)}
                <input
                  type="range"
                  min="0.5"
                  max="5"
                  step="0.05"
                  value={beta}
                  onChange={(e) => setBeta(Number(e.target.value))}
                  className="mt-2 w-full accent-[#e5232d]"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  setSigma(10)
                  setRho(28)
                  setBeta(2.67)
                }}
                className="border border-white/20 px-4 py-2 font-mono text-xs uppercase tracking-widest hover:border-[#e5232d]"
              >
                Reset Canonical Chaos
              </button>
            </div>

            <div className="overflow-hidden border border-white/10 bg-[#090909]">
              <canvas
                ref={chaosCanvasRef}
                width={760}
                height={440}
                className="h-full w-full"
              />
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
