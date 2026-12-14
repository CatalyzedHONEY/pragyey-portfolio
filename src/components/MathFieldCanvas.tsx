import { useEffect, useRef } from 'react'
import { usePortfolioInteractive } from '../lib/portfolioState'

interface GraphNode {
  x: number
  y: number
  vx: number
  vy: number
}

export default function MathFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { mathMode, blueprint } = usePortfolioInteractive()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (mathMode === 'off') {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      return
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let width = 0
    let height = 0
    let dpr = 1
    let frameId = 0
    let inView = true

    const mouse = { x: 0.5, y: 0.5, active: false }
    const accentHex = blueprint ? '214, 173, 84' : '229, 35, 45'

    // Lorenz state
    let lx = 0.1
    let ly = 0
    let lz = 0
    const lorenzPoints: Array<{ x: number; y: number; z: number }> = []
    const MAX_LORENZ = 680

    // Graph nodes
    const nodes: GraphNode[] = []

    function initGraph() {
      nodes.length = 0
      const count = width < 768 ? 26 : 46
      for (let i = 0; i < count; i += 1) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
        })
      }
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.max(1, Math.floor(width * dpr))
      canvas!.height = Math.max(1, Math.floor(height * dpr))
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      initGraph()
    }

    // Seed Lorenz points immediately so it's visible on frame 1
    function seedLorenz() {
      lorenzPoints.length = 0
      lx = 0.1
      ly = 0
      lz = 0
      const dt = 0.006
      for (let i = 0; i < 420; i += 1) {
        const dx = 10 * (ly - lx)
        const dy = lx * (28 - lz) - ly
        const dz = lx * ly - (8 / 3) * lz
        lx += dx * dt
        ly += dy * dt
        lz += dz * dt
        lorenzPoints.push({ x: lx, y: ly, z: lz })
      }
    }

    resize()
    seedLorenz()

    let angle = 0.5

    function drawLorenz() {
      if (!reducedMotion) {
        const dt = 0.0055
        for (let step = 0; step < 2; step += 1) {
          const dx = 10 * (ly - lx)
          const dy = lx * (28 - lz) - ly
          const dz = lx * ly - (8 / 3) * lz
          lx += dx * dt
          ly += dy * dt
          lz += dz * dt
          lorenzPoints.push({ x: lx, y: ly, z: lz })
          if (lorenzPoints.length > MAX_LORENZ) lorenzPoints.shift()
        }
        angle += 0.0022
      }

      const cx = width * (width < 1024 ? 0.5 : 0.62)
      const cy = height * 0.52
      const scale = Math.min(width, height) / 48
      const tiltX = mouse.active ? (mouse.y - 0.5) * 0.55 : 0.18
      const rotY = angle + (mouse.active ? (mouse.x - 0.5) * 0.75 : 0)

      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)
      const cosX = Math.cos(tiltX)
      const sinX = Math.sin(tiltX)

      ctx!.clearRect(0, 0, width, height)

      for (let i = 1; i < lorenzPoints.length; i += 1) {
        const p0 = lorenzPoints[i - 1]
        const p1 = lorenzPoints[i]

        const x0r = p0.x * cosY - (p0.z - 25) * sinY
        const z0r = p0.x * sinY + (p0.z - 25) * cosY
        const y0r = p0.y * cosX - z0r * sinX

        const x1r = p1.x * cosY - (p1.z - 25) * sinY
        const z1r = p1.x * sinY + (p1.z - 25) * cosY
        const y1r = p1.y * cosX - z1r * sinX

        const t = i / lorenzPoints.length
        ctx!.beginPath()
        ctx!.moveTo(cx + x0r * scale, cy + y0r * scale)
        ctx!.lineTo(cx + x1r * scale, cy + y1r * scale)
        ctx!.strokeStyle =
          t > 0.72
            ? `rgba(${accentHex}, ${(t - 0.5) * 0.65})`
            : `rgba(242, 240, 235, ${t * 0.2})`
        ctx!.lineWidth = t > 0.85 ? 1.5 : 0.9
        ctx!.stroke()
      }

      const head = lorenzPoints[lorenzPoints.length - 1]
      if (head) {
        const hx = head.x * cosY - (head.z - 25) * sinY
        const hz = head.x * sinY + (head.z - 25) * cosY
        const hy = head.y * cosX - hz * sinX
        ctx!.beginPath()
        ctx!.arc(cx + hx * scale, cy + hy * scale, 2.8, 0, Math.PI * 2)
        ctx!.fillStyle = `rgba(${accentHex}, 0.9)`
        ctx!.fill()
      }
    }

    function drawGraph() {
      ctx!.clearRect(0, 0, width, height)
      const maxDist = width < 768 ? 115 : 155
      const mx = mouse.x * width
      const my = mouse.y * height

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i]
        if (!reducedMotion) {
          node.x += node.vx
          node.y += node.vy
          if (node.x < 0 || node.x > width) node.vx *= -1
          if (node.y < 0 || node.y > height) node.vy *= -1
        }

        for (let j = i + 1; j < nodes.length; j += 1) {
          const other = nodes[j]
          const dx = node.x - other.x
          const dy = node.y - other.y
          const dist = Math.hypot(dx, dy)
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22
            ctx!.beginPath()
            ctx!.moveTo(node.x, node.y)
            ctx!.lineTo(other.x, other.y)
            ctx!.strokeStyle = `rgba(242, 240, 235, ${alpha})`
            ctx!.lineWidth = 0.8
            ctx!.stroke()
          }
        }

        if (mouse.active) {
          const md = Math.hypot(node.x - mx, node.y - my)
          if (md < maxDist * 1.2) {
            ctx!.beginPath()
            ctx!.moveTo(node.x, node.y)
            ctx!.lineTo(mx, my)
            ctx!.strokeStyle = `rgba(${accentHex}, ${(1 - md / (maxDist * 1.2)) * 0.45})`
            ctx!.lineWidth = 1
            ctx!.stroke()
          }
        }

        ctx!.beginPath()
        ctx!.arc(node.x, node.y, 1.8, 0, Math.PI * 2)
        ctx!.fillStyle = 'rgba(242, 240, 235, 0.35)'
        ctx!.fill()
      }
    }

    const fourierTrail: Array<{ x: number; y: number }> = []
    let fourierTime = 0

    function drawFourier() {
      ctx!.clearRect(0, 0, width, height)
      const cx = width * (width < 1024 ? 0.5 : 0.64)
      const cy = height * 0.5
      const baseR = Math.min(width, height) * 0.16

      const harmonics = [
        { freq: 1, radius: baseR, phase: 0 },
        { freq: -2, radius: baseR * 0.48, phase: 0.7 },
        { freq: 3, radius: baseR * 0.28, phase: 1.4 },
        { freq: -5, radius: baseR * 0.14, phase: 2.1 },
      ]

      let x = cx
      let y = cy

      for (const h of harmonics) {
        const theta = fourierTime * h.freq + h.phase
        const nx = x + h.radius * Math.cos(theta)
        const ny = y + h.radius * Math.sin(theta)

        ctx!.beginPath()
        ctx!.arc(x, y, h.radius, 0, Math.PI * 2)
        ctx!.strokeStyle = 'rgba(242, 240, 235, 0.08)'
        ctx!.lineWidth = 1
        ctx!.stroke()

        ctx!.beginPath()
        ctx!.moveTo(x, y)
        ctx!.lineTo(nx, ny)
        ctx!.strokeStyle = 'rgba(214, 173, 84, 0.35)'
        ctx!.lineWidth = 1
        ctx!.stroke()

        x = nx
        y = ny
      }

      if (!reducedMotion) {
        fourierTrail.push({ x, y })
        if (fourierTrail.length > 340) fourierTrail.shift()
        fourierTime += 0.018
      }

      for (let i = 1; i < fourierTrail.length; i += 1) {
        const t = i / fourierTrail.length
        ctx!.beginPath()
        ctx!.moveTo(fourierTrail[i - 1].x, fourierTrail[i - 1].y)
        ctx!.lineTo(fourierTrail[i].x, fourierTrail[i].y)
        ctx!.strokeStyle = `rgba(${accentHex}, ${t * 0.65})`
        ctx!.lineWidth = 1.3
        ctx!.stroke()
      }

      ctx!.beginPath()
      ctx!.arc(x, y, 3, 0, Math.PI * 2)
      ctx!.fillStyle = `rgba(${accentHex}, 0.9)`
      ctx!.fill()
    }

    function render() {
      if (inView) {
        if (mathMode === 'lorenz') drawLorenz()
        else if (mathMode === 'graph') drawGraph()
        else if (mathMode === 'fourier') drawFourier()
      }

      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(render)
      }
    }

    function onPointerMove(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      mouse.x = (event.clientX - rect.left) / rect.width
      mouse.y = (event.clientY - rect.top) / rect.height
      mouse.active = true
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting)
      },
      { threshold: 0.01 },
    )
    intersectionObserver.observe(canvas)

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    render()

    return () => {
      window.cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [mathMode, blueprint])

  if (mathMode === 'off') return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
    />
  )
}
