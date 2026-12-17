'use client'

import * as React from 'react'
import { DECOR_LS_KEYS } from '@/components/decor-control-bar'
import { DecorMode } from '@/constants/decor'

type RingEffect = {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  color: string
  lineWidth: number
}

type BurstParticle = {
  x: number
  y: number
  prevX: number
  prevY: number
  vx: number
  vy: number
  gravity: number
  drag: number
  size: number
  angle: number
  spin: number
  sway: number
  alpha: number
  decay: number
  color: string
  kind:
    | 'snowflake'
    | 'petal'
    | 'coin'
    | 'dove'
    | 'crescent'
    | 'orb'
    | 'firework'
    | 'star'
    | 'confetti'
    | 'balloon'
}

export default function ClickBurstEffect({ mode }: { mode: DecorMode }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)

  React.useEffect(() => {
    if (mode === DecorMode.NONE) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    const particles: BurstParticle[] = []
    const rings: RingEffect[] = []
    let animId: number | null = null

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }

    const drawStar = (r: number) => {
      const inner = r * 0.44
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : inner
        const a = (Math.PI / 5) * i - Math.PI / 2
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad)
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
      }
      ctx.closePath()
      ctx.fill()
    }

    const drawSnowflake = (r: number) => {
      ctx.lineWidth = 1.5
      ctx.lineCap = 'round'
      ctx.beginPath()
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI / 3) * i
        ctx.moveTo(Math.cos(a) * -r, Math.sin(a) * -r)
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      ctx.stroke()
    }

    const drawCrescent = (r: number) => {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0.3, Math.PI * 1.7)
      ctx.arc(r * 0.42, -r * 0.1, r * 0.78, Math.PI * 1.65, 0.35, true)
      ctx.closePath()
      ctx.fill()
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // 1. Vẽ vòng sóng lan tỏa (nếu có)
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i]
        ring.radius += (ring.maxRadius - ring.radius) * 0.14
        ring.alpha -= 0.032
        if (ring.alpha <= 0) {
          rings.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.globalAlpha = ring.alpha
        ctx.strokeStyle = ring.color
        ctx.lineWidth = ring.lineWidth
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }

      // 2. Vẽ các hạt hiệu ứng theo từng loại
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.prevX = p.x
        p.prevY = p.y
        p.sway += 0.14
        p.x += p.vx + (p.kind === 'confetti' || p.kind === 'balloon' ? Math.sin(p.sway) * 0.5 : 0)
        p.y += p.vy
        p.vy += p.gravity
        p.vx *= p.drag
        p.vy *= p.drag
        p.angle += p.spin
        p.alpha -= p.decay

        if (p.alpha <= 0) {
          particles.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = p.alpha

        if (p.kind === 'firework') {
          // Tia pháo hoa có đuôi sáng
          ctx.strokeStyle = p.color
          ctx.lineWidth = p.size
          ctx.lineCap = 'round'
          ctx.shadowColor = p.color
          ctx.shadowBlur = 8
          ctx.beginPath()
          ctx.moveTo(p.prevX, p.prevY)
          ctx.lineTo(p.x, p.y)
          ctx.stroke()
          ctx.restore()
          continue
        }

        ctx.translate(p.x, p.y)
        ctx.rotate(p.angle)
        ctx.fillStyle = p.color
        ctx.strokeStyle = p.color

        if (p.kind === 'snowflake') {
          ctx.shadowColor = '#bae6fd'
          ctx.shadowBlur = 5
          drawSnowflake(p.size)
        } else if (p.kind === 'petal') {
          ctx.beginPath()
          ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.kind === 'coin') {
          ctx.beginPath()
          ctx.arc(0, 0, p.size, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#991b1b'
          ctx.fillRect(-p.size * 0.3, -p.size * 0.3, p.size * 0.6, p.size * 0.6)
        } else if (p.kind === 'dove') {
          // Cánh chim bồ câu trắng vỗ bay lên
          const flap = Math.sin(p.sway * 1.4) * p.size * 0.45
          ctx.lineWidth = 2
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(-p.size, -flap)
          ctx.quadraticCurveTo(-p.size * 0.4, -p.size * 0.7 - flap, 0, 0)
          ctx.quadraticCurveTo(p.size * 0.4, -p.size * 0.7 - flap, p.size, -flap)
          ctx.stroke()
        } else if (p.kind === 'crescent') {
          ctx.shadowColor = '#fde047'
          ctx.shadowBlur = 8
          drawCrescent(p.size)
        } else if (p.kind === 'orb') {
          ctx.shadowColor = p.color
          ctx.shadowBlur = 10
          ctx.beginPath()
          ctx.arc(0, 0, p.size, 0, Math.PI * 2)
          ctx.fill()
        } else if (p.kind === 'star') {
          ctx.shadowColor = p.color
          ctx.shadowBlur = 6
          drawStar(p.size)
        } else if (p.kind === 'confetti') {
          ctx.fillRect(-p.size * 0.75, -p.size * 0.35, p.size * 1.5, p.size * 0.7)
        } else if (p.kind === 'balloon') {
          ctx.beginPath()
          ctx.ellipse(0, 0, p.size * 0.75, p.size, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.beginPath()
          ctx.moveTo(0, p.size)
          ctx.lineTo(0, p.size * 1.7)
          ctx.lineWidth = 1
          ctx.stroke()
        }

        ctx.restore()
      }

      if (particles.length > 0 || rings.length > 0) {
        animId = requestAnimationFrame(render)
      } else {
        animId = null
        ctx.clearRect(0, 0, width, height)
      }
    }

    const spawnByMode = (x: number, y: number) => {
      if (mode === DecorMode.CHRISTMAS) {
        // Vòng băng xanh lan nhẹ + bông tuyết pha lê rơi chậm
        rings.push({ x, y, radius: 4, maxRadius: 44, alpha: 0.7, color: '#38bdf8', lineWidth: 2 })
        const colors = ['#38bdf8', '#bae6fd', '#ffffff', '#7dd3fc']
        for (let i = 0; i < 10; i++) {
          const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.3
          const speed = 0.9 + Math.random() * 1.6
          particles.push({
            x, y, prevX: x, prevY: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.5,
            gravity: 0.04, drag: 0.985,
            size: 5 + Math.random() * 4,
            angle: Math.random() * Math.PI,
            spin: (Math.random() - 0.5) * 0.08,
            sway: Math.random() * Math.PI * 2,
            alpha: 1, decay: 0.018,
            color: colors[i % colors.length],
            kind: 'snowflake',
          })
        }
      } else if (mode === DecorMode.TET) {
        // Vòng hào quang đỏ-vàng + cánh hoa mai đào xoáy + đồng xu vàng
        rings.push({ x, y, radius: 4, maxRadius: 48, alpha: 0.75, color: '#facc15', lineWidth: 2.5 })
        const colors = ['#facc15', '#fde047', '#f472b6', '#fb7185']
        for (let i = 0; i < 12; i++) {
          const angle = (Math.PI * 2 * i) / 12
          const speed = 1.6 + Math.random() * 2.0
          const isCoin = i % 4 === 0
          particles.push({
            x, y, prevX: x, prevY: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.2,
            gravity: isCoin ? 0.14 : 0.05,
            drag: 0.98,
            size: isCoin ? 5.5 : 5 + Math.random() * 3.5,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.2,
            sway: Math.random() * Math.PI * 2,
            alpha: 1, decay: 0.02,
            color: isCoin ? '#facc15' : colors[i % colors.length],
            kind: isCoin ? 'coin' : 'petal',
          })
        }
      } else if (mode === DecorMode.REUNIFICATION_30_4) {
        // Đàn chim bồ câu nhỏ vỗ cánh bay vút lên trời + sao đỏ xanh vàng
        const isDark = document.documentElement.classList.contains('dark')
        const doveColor = isDark ? '#ffffff' : '#1d4ed8'
        for (let i = 0; i < 6; i++) {
          particles.push({
            x, y, prevX: x, prevY: y,
            vx: (Math.random() - 0.5) * 3.2,
            vy: -1.6 - Math.random() * 2.0,
            gravity: -0.02, drag: 0.99,
            size: 6 + Math.random() * 3.5,
            angle: 0, spin: 0,
            sway: Math.random() * Math.PI * 2,
            alpha: 1, decay: 0.017,
            color: doveColor,
            kind: 'dove',
          })
        }
        const starColors = ['#facc15', '#da251d', '#0066b3']
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI * 2 * i) / 6
          particles.push({
            x, y, prevX: x, prevY: y,
            vx: Math.cos(angle) * 2.2,
            vy: Math.sin(angle) * 2.2 - 0.8,
            gravity: 0.04, drag: 0.97,
            size: 4.5 + Math.random() * 2.5,
            angle: Math.random() * Math.PI,
            spin: 0.1, sway: 0,
            alpha: 1, decay: 0.024,
            color: starColors[i % starColors.length],
            kind: 'star',
          })
        }
      } else if (mode === DecorMode.MID_AUTUMN) {
        // Trăng lưỡi liềm vàng & đốm sáng đom đóm bay lơ lửng lên trời
        rings.push({ x, y, radius: 3, maxRadius: 40, alpha: 0.65, color: '#fde047', lineWidth: 1.8 })
        const colors = ['#fde047', '#f59e0b', '#fb923c', '#c084fc']
        for (let i = 0; i < 10; i++) {
          const isMoon = i < 3
          particles.push({
            x: x + (Math.random() - 0.5) * 16,
            y: y + (Math.random() - 0.5) * 12,
            prevX: x, prevY: y,
            vx: (Math.random() - 0.5) * 1.4,
            vy: -1.2 - Math.random() * 1.8,
            gravity: -0.025, drag: 0.99,
            size: isMoon ? 6.5 : 3 + Math.random() * 2.5,
            angle: (Math.random() - 0.5) * 0.6,
            spin: isMoon ? 0.03 : 0,
            sway: Math.random() * Math.PI * 2,
            alpha: 1, decay: 0.016,
            color: isMoon ? '#fde047' : colors[i % colors.length],
            kind: isMoon ? 'crescent' : 'orb',
          })
        }
      } else if (mode === DecorMode.NATIONAL_DAY_2_9) {
        // Pháo hoa đỏ-vàng có vệt đuôi sáng + ngôi sao vàng 5 cánh bừng sáng ở tâm
        rings.push({ x, y, radius: 4, maxRadius: 56, alpha: 0.85, color: '#da251d', lineWidth: 2.5 })
        const colors = ['#facc15', '#fde047', '#ef4444', '#ffffff']
        for (let i = 0; i < 16; i++) {
          const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.15
          const speed = 2.8 + Math.random() * 2.8
          particles.push({
            x, y, prevX: x, prevY: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 0.09, drag: 0.95,
            size: 2.6,
            angle: 0, spin: 0, sway: 0,
            alpha: 1, decay: 0.026,
            color: colors[i % colors.length],
            kind: 'firework',
          })
        }
        particles.push({
          x, y, prevX: x, prevY: y,
          vx: 0, vy: -0.4, gravity: 0, drag: 1,
          size: 11, angle: 0, spin: 0.06, sway: 0,
          alpha: 1, decay: 0.025,
          color: '#facc15',
          kind: 'star',
        })
      } else if (mode === DecorMode.KIM_PHU_BIRTHDAY) {
        // Bóng bay mini bay lên + pháo giấy confetti bật tung rồi rơi lắc lư
        const colors = ['#ef4444', '#facc15', '#ec4899', '#38bdf8', '#34d399', '#a855f7']
        for (let i = 0; i < 4; i++) {
          particles.push({
            x: x + (Math.random() - 0.5) * 18,
            y,
            prevX: x, prevY: y,
            vx: (Math.random() - 0.5) * 1.2,
            vy: -2.0 - Math.random() * 1.4,
            gravity: -0.03, drag: 0.99,
            size: 6.5 + Math.random() * 2,
            angle: 0, spin: 0,
            sway: Math.random() * Math.PI * 2,
            alpha: 1, decay: 0.014,
            color: colors[i % colors.length],
            kind: 'balloon',
          })
        }
        for (let i = 0; i < 12; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.8
          const speed = 2.2 + Math.random() * 3.0
          particles.push({
            x, y, prevX: x, prevY: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 0.11, drag: 0.97,
            size: 5 + Math.random() * 3,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.28,
            sway: Math.random() * Math.PI * 2,
            alpha: 1, decay: 0.018,
            color: colors[i % colors.length],
            kind: 'confetti',
          })
        }
      }
    }

    const handlePointerDown = (e: PointerEvent) => {
      try {
        if (localStorage.getItem(DECOR_LS_KEYS.ENABLED) === 'false') return
        if (localStorage.getItem(DECOR_LS_KEYS.CLICK_FX) === 'false') return
      } catch {}

      spawnByMode(e.clientX, e.clientY)

      if (animId === null) {
        animId = requestAnimationFrame(render)
      }
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointerdown', handlePointerDown)
      if (animId !== null) cancelAnimationFrame(animId)
      ctx.clearRect(0, 0, width, height)
    }
  }, [mode])

  if (mode === DecorMode.NONE) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
    />
  )
}
