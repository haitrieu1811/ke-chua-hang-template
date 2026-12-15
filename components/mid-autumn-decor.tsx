'use client'

import * as React from 'react'
import { Moon, Sparkles } from 'lucide-react'
import { DECOR_LS_KEYS, DecorControlBar } from '@/components/decor-control-bar'

// Giai điệu chuẩn "Rước đèn tháng Tám" (Tết Trung Thu rước đèn đi chơi...)
const MID_AUTUMN_MELODY: Array<[number, number]> = [
  // Tết Trung Thu rước đèn đi chơi
  [523.25, 0.22],
  [587.33, 0.22],
  [659.25, 0.25],
  [659.25, 0.22],
  [587.33, 0.22],
  [523.25, 0.22],
  [440.0, 0.45],
  // Em rước đèn đi khắp phố phường
  [440.0, 0.22],
  [523.25, 0.22],
  [587.33, 0.25],
  [587.33, 0.22],
  [523.25, 0.22],
  [440.0, 0.22],
  [392.0, 0.45],
  // Lòng vui sướng với đèn trong tay
  [523.25, 0.22],
  [587.33, 0.22],
  [659.25, 0.25],
  [783.99, 0.3],
  [659.25, 0.22],
  [587.33, 0.22],
  [659.25, 0.45],
  // Em múa ca trong ánh trăng rằm
  [783.99, 0.22],
  [880.0, 0.25],
  [783.99, 0.22],
  [659.25, 0.22],
  [587.33, 0.25],
  [659.25, 0.22],
  [523.25, 0.75],
]

type SkyLantern = {
  x: number
  y: number
  w: number
  h: number
  speedY: number
  wobble: number
  opacity: number
}

/** Đèn ông sao 5 cánh (góc trên trái) */
function StarLanternCorner() {
  return (
    <svg viewBox="0 0 120 130" className="w-16 sm:w-24 xl:w-28 h-auto drop-shadow-lg select-none" aria-hidden="true">
      <line x1="60" y1="0" x2="60" y2="20" stroke="#f59e0b" strokeWidth="3" />
      <circle cx="60" cy="64" r="40" fill="none" stroke="#f59e0b" strokeWidth="3.5" />
      <polygon
        points="60,24 70,50 98,50 75,67 84,94 60,77 36,94 45,67 22,50 50,50"
        fill="#ef4444"
        stroke="#fde047"
        strokeWidth="2.5"
      />
      <circle cx="60" cy="62" r="10" fill="#fef08a" opacity="0.9" />
      <line x1="60" y1="104" x2="60" y2="124" stroke="#facc15" strokeWidth="3" />
    </svg>
  )
}

/** Trăng rằm vàng & Đám mây (góc trên phải) */
function FullMoonCorner() {
  return (
    <svg viewBox="0 0 130 120" className="w-16 sm:w-24 xl:w-28 h-auto drop-shadow-xl select-none" aria-hidden="true">
      <circle cx="78" cy="50" r="36" fill="#fde047" opacity="0.25" />
      <circle cx="78" cy="50" r="28" fill="#facc15" />
      <circle cx="70" cy="42" r="6" fill="#eab308" opacity="0.45" />
      <circle cx="88" cy="58" r="4" fill="#eab308" opacity="0.45" />
      <path
        d="M18 82 Q24 68 38 72 Q46 60 62 66 Q76 64 80 78 Q92 80 90 90 L22 90 Q12 90 18 82 Z"
        fill="#fef3c7"
        opacity="0.9"
      />
    </svg>
  )
}

/** Đèn lồng cá chép rực rỡ bên trái */
function CarpLanternIllustration() {
  return (
    <svg viewBox="0 0 120 90" className="w-16 sm:w-24 h-auto drop-shadow-lg select-none" aria-hidden="true">
      {/* Đuôi cá */}
      <path d="M22 45 L4 26 L12 45 L4 64 Z" fill="#f97316" />
      {/* Thân cá chép đỏ cam */}
      <ellipse cx="64" cy="45" rx="42" ry="24" fill="#ef4444" />
      <ellipse cx="64" cy="45" rx="28" ry="16" fill="#fb923c" opacity="0.65" />
      {/* Vây trên & dưới */}
      <path d="M52 22 Q64 6 78 22 Z" fill="#facc15" />
      <path d="M52 68 Q64 82 78 68 Z" fill="#facc15" />
      {/* Mắt & vảy vàng */}
      <circle cx="88" cy="40" r="4" fill="#ffffff" />
      <circle cx="89" cy="40" r="2" fill="#1e1b4b" />
      <circle cx="58" cy="42" r="5" fill="#fde047" opacity="0.8" />
      <circle cx="44" cy="48" r="4.5" fill="#fde047" opacity="0.7" />
    </svg>
  )
}

const LS_KEY = DECOR_LS_KEYS.ENABLED
const LS_FX_KEY = DECOR_LS_KEYS.FX
const LS_MUSIC_KEY = DECOR_LS_KEYS.MUSIC

export default function MidAutumnDecor({ isDashboard = false }: { isDashboard?: boolean }) {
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
      const nextOn = localStorage.getItem(LS_KEY) !== 'false'
      const nextFx = localStorage.getItem(LS_FX_KEY) !== 'false'
      const nextVisuals = localStorage.getItem(DECOR_LS_KEYS.VISUALS) !== 'false'
      const nextMusic = nextOn && localStorage.getItem(LS_MUSIC_KEY) !== 'false'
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

  // Hiệu ứng Đèn trời (Sky Lanterns) bay từ dưới lên
  React.useEffect(() => {
    if (!enabled || !fxEnabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const count = width < 768 ? 14 : 24
    const lanterns: SkyLantern[] = Array.from({ length: count }, () => {
      const w = 12 + Math.random() * 10
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        w,
        h: w * 1.35,
        speedY: 0.45 + Math.random() * 0.65,
        wobble: Math.random() * Math.PI * 2,
        opacity: 0.55 + Math.random() * 0.35,
      }
    })

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      for (const l of lanterns) {
        l.wobble += 0.015
        l.y -= l.speedY
        l.x += Math.sin(l.wobble) * 0.35

        if (l.y < -l.h - 20) {
          l.y = height + 20
          l.x = Math.random() * width
        }

        ctx.save()
        ctx.translate(l.x, l.y)
        const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, l.h)
        grad.addColorStop(0, `rgba(254, 240, 138, ${l.opacity})`)
        grad.addColorStop(0.55, `rgba(249, 115, 22, ${l.opacity * 0.9})`)
        grad.addColorStop(1, `rgba(220, 38, 38, ${l.opacity * 0.7})`)

        ctx.fillStyle = grad
        ctx.shadowColor = 'rgba(251, 191, 36, 0.7)'
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.roundRect(-l.w / 2, -l.h / 2, l.w, l.h, 5)
        ctx.fill()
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
      const [freq, dur] = MID_AUTUMN_MELODY[noteIdx]
      noteIdx = (noteIdx + 1) % MID_AUTUMN_MELODY.length

      // Âm sắc chuông trong trẻo (sine + hòa âm quãng 8 nhẹ)
      const osc1 = ctx.createOscillator()
      const osc2 = ctx.createOscillator()
      const gain = ctx.createGain()
      osc1.type = 'sine'
      osc2.type = 'sine'
      osc1.frequency.setValueAtTime(freq, ctx.currentTime)
      osc2.frequency.setValueAtTime(freq * 2, ctx.currentTime)

      gain.gain.setValueAtTime(0.001, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur * 0.95)

      const gain2 = ctx.createGain()
      gain2.gain.setValueAtTime(0.012, ctx.currentTime)

      osc1.connect(gain)
      osc2.connect(gain2)
      gain2.connect(gain)
      gain.connect(ctx.destination)

      osc1.start()
      osc2.start()
      osc1.stop(ctx.currentTime + dur)
      osc2.stop(ctx.currentTime + dur)

      musicTimerRef.current = setTimeout(playNext, dur * 1000 + 30)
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
        localStorage.setItem(LS_FX_KEY, String(next))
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
        localStorage.setItem(LS_MUSIC_KEY, 'false')
      } catch {}
    } else {
      userMutedRef.current = false
      startMusic()
      setMusicEnabled(true)
      try {
        localStorage.setItem(LS_MUSIC_KEY, 'true')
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
        localStorage.setItem(LS_KEY, 'false')
        localStorage.setItem(LS_MUSIC_KEY, 'false')
      } catch {}
    } else {
      setEnabled(true)
      setFxEnabled(true)
      try {
        localStorage.setItem(LS_KEY, 'true')
        localStorage.setItem(LS_FX_KEY, 'true')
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
        modeLabel="Trung Thu"
        modeIcon={<Moon className="size-4 text-amber-300" />}
        fxIcon={<Sparkles className="size-4" />}
        containerClassName="border-2 border-amber-300/75 bg-linear-to-r from-indigo-950 via-purple-950 to-amber-950 text-amber-200"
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
            className="pointer-events-none fixed top-0 inset-x-0 z-60 h-1 bg-linear-to-r from-indigo-700 via-amber-400 to-purple-700"
          />
        ) : (
          <>
            <div aria-hidden="true" className="pointer-events-none fixed top-0 left-2 z-50">
              <StarLanternCorner />
            </div>
            <div aria-hidden="true" className="pointer-events-none fixed top-1 right-2 z-50">
              <FullMoonCorner />
            </div>

            {/* Đèn lồng cá chép bồng bềnh bên trái */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed bottom-20 left-2 sm:left-3 z-40 animate-bounce"
              style={{ animationDuration: '4s' }}
            >
              <CarpLanternIllustration />
            </div>
          </>
        ))}

      {fxEnabled && (
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]" />
      )}

      <DecorControlBar
        enabled={enabled}
        fxEnabled={fxEnabled}
        visualsEnabled={visualsEnabled}
        musicEnabled={musicEnabled}
        modeLabel="Trung Thu"
        modeIcon={<Moon className="size-4 text-amber-300" />}
        fxIcon={<Sparkles className="size-4" />}
        containerClassName="border-2 border-amber-300/75 bg-linear-to-r from-indigo-950 via-purple-950 to-amber-950 text-amber-200"
        fxActiveClassName="bg-amber-300/20 text-amber-200"
        musicActiveClassName="bg-amber-400 text-indigo-950 hover:bg-amber-300"
        positionClassName={isDashboard ? 'bottom-4 right-4' : undefined}
        onToggleFx={toggleFx}
        onToggleVisuals={toggleVisuals}
        onToggleMusic={toggleMusic}
        onToggleMode={toggleMode}
      />
    </>
  )
}
