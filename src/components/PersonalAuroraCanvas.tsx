import { useEffect, useRef } from 'react'

interface AuroraOrb {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
}

export default function PersonalAuroraCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let width = window.innerWidth
    let height = window.innerHeight
    let frameId = 0
    const mouse = { x: 0.5, y: 0.4 }

    const orbs: AuroraOrb[] = [
      { x: 0.2, y: 0.25, vx: 0.0005, vy: 0.00035, radius: 0.48, color: 'rgba(139, 92, 246, 0.26)' },
      { x: 0.8, y: 0.3, vx: -0.00042, vy: 0.0004, radius: 0.44, color: 'rgba(255, 59, 107, 0.22)' },
      { x: 0.55, y: 0.78, vx: 0.00035, vy: -0.00045, radius: 0.5, color: 'rgba(0, 212, 255, 0.16)' },
      { x: 0.3, y: 0.75, vx: 0.0003, vy: 0.00028, radius: 0.36, color: 'rgba(204, 255, 0, 0.09)' },
    ]

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      const scale = 0.5
      canvas!.width = Math.max(1, Math.floor(width * scale))
      canvas!.height = Math.max(1, Math.floor(height * scale))
      ctx!.setTransform(scale, 0, 0, scale, 0, 0)
    }

    function render() {
      ctx!.clearRect(0, 0, width, height)
      ctx!.fillStyle = '#05050a'
      ctx!.fillRect(0, 0, width, height)

      const maxDim = Math.max(width, height)

      orbs.forEach((orb, idx) => {
        if (!reducedMotion) {
          orb.x += orb.vx
          orb.y += orb.vy
          if (orb.x < 0.05 || orb.x > 0.95) orb.vx *= -1
          if (orb.y < 0.05 || orb.y > 0.95) orb.vy *= -1
        }

        const pullX = (mouse.x - 0.5) * (idx % 2 === 0 ? 0.08 : -0.06)
        const pullY = (mouse.y - 0.5) * (idx % 2 === 0 ? 0.08 : -0.06)
        const cx = (orb.x + pullX) * width
        const cy = (orb.y + pullY) * height
        const r = orb.radius * maxDim

        const grad = ctx!.createRadialGradient(cx, cy, 0, cx, cy, r)
        grad.addColorStop(0, orb.color)
        grad.addColorStop(1, 'rgba(5, 5, 10, 0)')
        ctx!.fillStyle = grad
        ctx!.beginPath()
        ctx!.arc(cx, cy, r, 0, Math.PI * 2)
        ctx!.fill()
      })

      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(render)
      }
    }

    function onPointerMove(event: PointerEvent) {
      mouse.x = event.clientX / Math.max(1, window.innerWidth)
      mouse.y = event.clientY / Math.max(1, window.innerHeight)
    }

    resize()
    render()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
