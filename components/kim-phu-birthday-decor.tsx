'use client'

import * as React from 'react'
import { Cake, PartyPopper } from 'lucide-react'
import { DECOR_LS_KEYS, DecorControlBar } from '@/components/decor-control-bar'

// Giai điệu chuẩn "Happy Birthday to You" (giọng Đô trưởng)
const HAPPY_BIRTHDAY_MELODY: Array<[number, number]> = [
  // Happy birthday to you
  [392.0, 0.24],
  [392.0, 0.16],
  [440.0, 0.4],
  [392.0, 0.4],
  [523.25, 0.4],
  [493.88, 0.8],
  // Happy birthday to you
  [392.0, 0.24],
  [392.0, 0.16],
  [440.0, 0.4],
  [392.0, 0.4],
  [587.33, 0.4],
  [523.25, 0.8],
  // Happy birthday dear Kim Phu
  [392.0, 0.24],
  [392.0, 0.16],
  [783.99, 0.4],
  [659.25, 0.4],
  [523.25, 0.4],
  [493.88, 0.4],
  [440.0, 0.75],
  // Happy birthday to you
  [698.46, 0.24],
  [698.46, 0.16],
  [659.25, 0.4],
  [523.25, 0.4],
  [587.33, 0.4],
  [523.25, 0.95],
]

type Confetti = {
  x: number
  y: number
  w: number
  h: number
  speedY: number
  sway: number
  swaySpeed: number
  angle: number
  spin: number
  color: string
  opacity: number
}

/** Chùm bóng bay sinh nhật góc trên trái / phải */
function BirthdayBalloonsCorner({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={
        side === 'left'
          ? 'pointer-events-none fixed top-2 left-1.5 sm:left-2.5 z-50'
          : 'pointer-events-none fixed top-2 right-1.5 sm:right-2.5 z-50'
      }
    >
      <svg viewBox="0 0 110 110" className="w-10 sm:w-16 lg:w-20 h-auto drop-shadow-md select-none" aria-hidden="true">
        {/* Dây bóng bay */}
        <path d="M32 60 Q36 84 48 104" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
        <path d="M58 56 Q56 80 52 104" fill="none" stroke="#ef4444" strokeWidth="1.5" />
        <path d="M82 62 Q72 84 56 104" fill="none" stroke="#ec4899" strokeWidth="1.5" />

        {/* Bóng vàng */}
        <ellipse cx="32" cy="36" rx="18" ry="22" fill="#facc15" />
        <ellipse cx="26" cy="28" rx="4" ry="7" fill="#fef9c3" opacity="0.7" />
        {/* Bóng đỏ thương hiệu Kim Phú */}
        <ellipse cx="58" cy="30" rx="20" ry="24" fill="#dc2626" />
        <ellipse cx="51" cy="22" rx="4.5" ry="7.5" fill="#fecaca" opacity="0.65" />
        {/* Bóng hồng */}
        <ellipse cx="82" cy="38" rx="17" ry="21" fill="#ec4899" />
        <ellipse cx="77" cy="30" rx="3.5" ry="6.5" fill="#fbcfe8" opacity="0.7" />
      </svg>
    </div>
  )
}

/** Bánh kem sinh nhật 2 tầng có nến lung linh (góc dưới trái) */
function BirthdayCakeSvg() {
  return (
    <svg
      viewBox="0 0 140 120"
      className="w-16 sm:w-24 lg:w-30 h-auto drop-shadow-[0_8px_14px_rgba(0,0,0,0.25)] select-none"
      aria-hidden="true"
    >
      {/* Ngọn lửa nến */}
      {[52, 70, 88].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="16" rx="4" ry="7" fill="#f97316" />
          <ellipse cx={x} cy="17.5" rx="2" ry="4" fill="#fef08a" />
          <rect x={x - 3} y="23" width="6" height="17" rx="2" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
        </g>
      ))}

      {/* Tầng bánh trên */}
      <rect x="38" y="40" width="64" height="26" rx="6" fill="#fda4af" stroke="#e11d48" strokeWidth="1.5" />
      <path d="M38 46 Q46 54 54 46 Q62 54 70 46 Q78 54 86 46 Q94 54 102 46 L102 40 L38 40 Z" fill="#fff1f2" />

      {/* Tầng bánh dưới */}
      <rect x="20" y="66" width="100" height="34" rx="8" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
      <path
        d="M20 73 Q30 82 40 73 Q50 82 60 73 Q70 82 80 73 Q90 82 100 73 Q110 82 120 73 L120 66 L20 66 Z"
        fill="#fef08a"
      />
      <text
        x="70"
        y="91"
        textAnchor="middle"
        fill="#fef08a"
        fontSize="10.5"
        fontWeight="900"
        fontFamily="sans-serif"
        letterSpacing="0.8"
      >
        KIM PHÚ
      </text>

      {/* Đĩa bánh */}
      <ellipse cx="70" cy="102" rx="58" ry="7" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1.2" />
    </svg>
  )
}

/** Hộp quà & Ruy-băng chúc mừng Sinh nhật Kim Phú (góc phải trên nút liên hệ) */
function BirthdayBadge() {
  return (
    <svg
      viewBox="0 0 130 125"
      className="w-16 sm:w-24 lg:w-28 h-auto drop-shadow-[0_8px_14px_rgba(0,0,0,0.28)] select-none"
      aria-hidden="true"
    >
      {/* Ngôi sao lấp lánh xung quanh */}
      <polygon points="20,24 22,29 27,31 22,33 20,38 18,33 13,31 18,29" fill="#facc15" />
      <polygon points="110,18 112,23 117,25 112,27 110,32 108,27 103,25 108,23" fill="#fde047" />
      <circle cx="96" cy="14" r="2.5" fill="#fb7185" />
      <circle cx="32" cy="14" r="2.2" fill="#38bdf8" />

      {/* Nơ vàng trên nắp hộp quà */}
      <path d="M65 34 C50 18 35 22 42 34 C48 40 58 38 65 34 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="1.4" />
      <path d="M65 34 C80 18 95 22 88 34 C82 40 72 38 65 34 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="1.4" />
      <circle cx="65" cy="34" r="5" fill="#eab308" stroke="#a16207" strokeWidth="1.2" />

      {/* Nắp hộp quà */}
      <rect x="26" y="34" width="78" height="14" rx="4" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
      <rect x="59" y="34" width="12" height="14" fill="#facc15" />

      {/* Thân hộp quà */}
      <rect x="31" y="48" width="68" height="44" rx="5" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
      <rect x="59" y="48" width="12" height="44" fill="#facc15" />
      <rect x="31" y="65" width="68" height="9" fill="#facc15" opacity="0.9" />

      {/* Dải ruy-băng vàng chúc mừng phía dưới */}
      <path d="M12 88 L26 88 L22 106 L12 106 L17 97 Z" fill="#b91c1c" />
      <path d="M118 88 L104 88 L108 106 L118 106 L113 97 Z" fill="#b91c1c" />
      <rect x="18" y="84" width="94" height="28" rx="7" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.8" />
      <text
        x="65"
        y="96"
        textAnchor="middle"
        fill="#991b1b"
        fontSize="8.2"
        fontWeight="900"
        fontFamily="sans-serif"
        letterSpacing="0.5"
      >
        HAPPY BIRTHDAY
      </text>
      <text
        x="65"
        y="107.5"
        textAnchor="middle"
        fill="#b91c1c"
        fontSize="10.5"
        fontWeight="900"
        fontFamily="sans-serif"
        letterSpacing="1"
      >
        KIM PHÚ
      </text>
    </svg>
  )
}

export default function KimPhuBirthdayDecor({ isDashboard = false }: { isDashboard?: boolean }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const audioCtxRef = React.useRef<AudioContext | null>(null)
  const musicTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const isPlayingRef = React.useRef(false)
  const userMutedRef = React.useRef(false)

  const [hydrated, setHydrated] = React.useState(false)
  const [enabled, setEnabled] = React.useState(true)
  const [fxEnabled, setFxEnabled] = React.useState(true)
  const [visualsEnabled, setVisualsEnabled] = React.useState(true)
  const [musicEnabled, setMusicEnabled] = React.useState(true)

  React.useEffect(() => {
    try {
      const nextOn = localStorage.getItem(DECOR_LS_KEYS.ENABLED) !== 'false'
      const nextFx = localStorage.getItem(DECOR_LS_KEYS.FX) !== 'false'
      const nextVisuals = localStorage.getItem(DECOR_LS_KEYS.VISUALS) !== 'false'
      const nextMusic = nextOn && localStorage.getItem(DECOR_LS_KEYS.MUSIC) !== 'false'
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEnabled(nextOn)
      setFxEnabled(nextFx)
      setVisualsEnabled(nextVisuals)
      setMusicEnabled(nextMusic)
      userMutedRef.current = !nextMusic
    } catch {
    } finally {
      setHydrated(true)
    }
  }, [])

  // Hiệu ứng pháo giấy confetti sinh nhật rơi rực rỡ
  React.useEffect(() => {
    if (!enabled || !fxEnabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const colors = ['#ef4444', '#facc15', '#ec4899', '#38bdf8', '#34d399', '#a855f7']
    const count = width < 768 ? 26 : 46
    const items: Confetti[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 3,
      speedY: 0.75 + Math.random() * 1.1,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.02 + Math.random() * 0.025,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.06,
      color: colors[i % colors.length],
      opacity: 0.7 + Math.random() * 0.3,
    }))

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      for (const c of items) {
        c.sway += c.swaySpeed
        c.y += c.speedY
        c.x += Math.sin(c.sway) * 0.65
        c.angle += c.spin

        if (c.y > height + 16) {
          c.y = -16
          c.x = Math.random() * width
        }
        if (c.x > width + 16) c.x = -16
        if (c.x < -16) c.x = width + 16

        ctx.save()
        ctx.translate(c.x, c.y)
        ctx.rotate(c.angle)
        ctx.globalAlpha = c.opacity
        ctx.fillStyle = c.color
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h)
        ctx.restore()
      }
      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
      ctx.clearRect(0, 0, width, height)
    }
  }, [enabled, fxEnabled])

  const stopMusic = React.useCallback(() => {
    isPlayingRef.current = false
    if (musicTimerRef.current) {
      clearTimeout(musicTimerRef.current)
      musicTimerRef.current = null
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
  }, [])

  const startMusic = React.useCallback(() => {
    if (isPlayingRef.current) {
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {})
      }
      return
    }
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    audioCtxRef.current = ctx
    isPlayingRef.current = true
    let noteIdx = 0

    const playNext = () => {
      if (!isPlayingRef.current || !audioCtxRef.current) return
      if (ctx.state !== 'running') {
        musicTimerRef.current = setTimeout(playNext, 150)
        return
      }
      const [freq, dur] = HAPPY_BIRTHDAY_MELODY[noteIdx]
      noteIdx = (noteIdx + 1) % HAPPY_BIRTHDAY_MELODY.length

      // Âm sắc hộp nhạc sinh nhật trong trẻo
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)

      gain.gain.setValueAtTime(0.001, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur * 0.92)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + dur)

      musicTimerRef.current = setTimeout(playNext, dur * 1000 + 35)
    }

    ctx.resume().catch(() => {})
    playNext()
  }, [])

  React.useEffect(() => {
    if (!hydrated || !enabled || !musicEnabled) {
      stopMusic()
      return
    }
    startMusic()
    const removeListeners = () => {
      window.removeEventListener('pointerdown', unlock, true)
      window.removeEventListener('click', unlock, true)
      window.removeEventListener('touchstart', unlock, true)
      window.removeEventListener('keydown', unlock, true)
    }
    const unlock = () => {
      if (userMutedRef.current) {
        removeListeners()
        return
      }
      if (audioCtxRef.current?.state === 'running') {
        removeListeners()
        return
      }
      stopMusic()
      startMusic()
      const updatedCtx: AudioContext | null = audioCtxRef.current
      if (updatedCtx?.state === 'running') removeListeners()
    }
    window.addEventListener('pointerdown', unlock, true)
    window.addEventListener('click', unlock, true)
    window.addEventListener('touchstart', unlock, true)
    window.addEventListener('keydown', unlock, true)
    return () => {
      removeListeners()
      stopMusic()
    }
  }, [hydrated, enabled, musicEnabled, startMusic, stopMusic])

  const toggleFx = () => {
    setFxEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(DECOR_LS_KEYS.FX, String(next))
      } catch {}
      return next
    })
  }

  const toggleVisuals = () => {
    setVisualsEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(DECOR_LS_KEYS.VISUALS, String(next))
      } catch {}
      return next
    })
  }

  const toggleMusic = () => {
    if (musicEnabled) {
      userMutedRef.current = true
      stopMusic()
      setMusicEnabled(false)
      try {
        localStorage.setItem(DECOR_LS_KEYS.MUSIC, 'false')
      } catch {}
    } else {
      userMutedRef.current = false
      startMusic()
      setMusicEnabled(true)
      try {
        localStorage.setItem(DECOR_LS_KEYS.MUSIC, 'true')
      } catch {}
    }
  }

  const toggleMode = () => {
    if (enabled) {
      userMutedRef.current = true
      stopMusic()
      setMusicEnabled(false)
      setEnabled(false)
      try {
        localStorage.setItem(DECOR_LS_KEYS.ENABLED, 'false')
        localStorage.setItem(DECOR_LS_KEYS.MUSIC, 'false')
      } catch {}
    } else {
      setEnabled(true)
      setFxEnabled(true)
      try {
        localStorage.setItem(DECOR_LS_KEYS.ENABLED, 'true')
        localStorage.setItem(DECOR_LS_KEYS.FX, 'true')
      } catch {}
    }
  }

  if (!enabled) {
    return (
      <DecorControlBar
        enabled={false}
        fxEnabled={fxEnabled}
        visualsEnabled={visualsEnabled}
        musicEnabled={musicEnabled}
        modeLabel="Sinh nhật Kim Phú"
        modeIcon={<Cake className="size-4 text-yellow-200" />}
        fxIcon={<PartyPopper className="size-4" />}
        containerClassName="border-2 border-amber-300/85 bg-linear-to-r from-rose-600 via-red-600 to-amber-600 text-white"
        positionClassName={isDashboard ? 'bottom-4 right-4' : undefined}
        onToggleFx={toggleFx}
        onToggleVisuals={toggleVisuals}
        onToggleMusic={toggleMusic}
        onToggleMode={toggleMode}
      />
    )
  }

  return (
    <>
      {visualsEnabled &&
        (isDashboard ? (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 inset-x-0 z-60 h-1 bg-linear-to-r from-rose-500 via-amber-400 to-pink-500"
          />
        ) : (
          <>
            <BirthdayBalloonsCorner side="left" />
            <BirthdayBalloonsCorner side="right" />
          </>
        ))}

      {fxEnabled && (
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]" />
      )}

      {visualsEnabled && !isDashboard && (
        <>
          {/* Bánh kem sinh nhật góc dưới bên trái */}
          <div aria-hidden="true" className="pointer-events-none fixed bottom-20 left-2 sm:left-3 z-40">
            <BirthdayCakeSvg />
          </div>

          {/* Huy hiệu Happy Birthday Kim Phú góc phải (trên nút liên hệ) */}
          <div aria-hidden="true" className="pointer-events-none fixed bottom-56 sm:bottom-68 right-2 sm:right-3 z-40">
            <BirthdayBadge />
          </div>
        </>
      )}

      <DecorControlBar
        enabled={enabled}
        fxEnabled={fxEnabled}
        visualsEnabled={visualsEnabled}
        musicEnabled={musicEnabled}
        modeLabel="Sinh nhật Kim Phú"
        modeIcon={<Cake className="size-4 text-yellow-200" />}
        fxIcon={<PartyPopper className="size-4" />}
        containerClassName="border-2 border-amber-300/85 bg-linear-to-r from-rose-600 via-red-600 to-amber-600 text-white"
        musicActiveClassName="bg-amber-300 text-red-950 hover:bg-amber-200"
        positionClassName={isDashboard ? 'bottom-4 right-4' : undefined}
        onToggleFx={toggleFx}
        onToggleVisuals={toggleVisuals}
        onToggleMusic={toggleMusic}
        onToggleMode={toggleMode}
      />
    </>
  )
}
