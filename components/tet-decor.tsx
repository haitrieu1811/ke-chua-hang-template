'use client'

import * as React from 'react'
import { Flower2, Sparkles } from 'lucide-react'
import { DECOR_LS_KEYS, DecorControlBar } from '@/components/decor-control-bar'

// Giai điệu chuẩn điệp khúc "Happy New Year" (ABBA - giọng Đô trưởng)
const HAPPY_NEW_YEAR_MELODY: Array<[number, number]> = [
  // Happy New Year (mi - fa - sol - Mi - Mi)
  [329.63, 0.24],
  [349.23, 0.24],
  [392.0, 0.26],
  [659.25, 0.45],
  [659.25, 0.55],
  // Happy New Year (mi - fa - sol - Re - Re)
  [329.63, 0.24],
  [349.23, 0.24],
  [392.0, 0.26],
  [587.33, 0.45],
  [587.33, 0.55],
  // May we all have a vision now and then (mi - fa# - sol# - Do - si - la - si - la - sol - sol)
  [329.63, 0.24],
  [369.99, 0.24],
  [415.3, 0.28],
  [523.25, 0.36],
  [493.88, 0.24],
  [440.0, 0.24],
  [493.88, 0.26],
  [440.0, 0.24],
  [392.0, 0.35],
  [392.0, 0.45],
  // Of a world where every neighbour is a friend (la - sol - sol - la - sol - fa - fa - mi - fa - sol - sol - fa - mi - re)
  [440.0, 0.24],
  [392.0, 0.24],
  [392.0, 0.24],
  [440.0, 0.24],
  [392.0, 0.24],
  [349.23, 0.28],
  [349.23, 0.24],
  [329.63, 0.24],
  [349.23, 0.24],
  [392.0, 0.32],
  [392.0, 0.24],
  [349.23, 0.24],
  [329.63, 0.26],
  [293.66, 0.65],
  // Ending (sol - sol - sol - fa - mi - re | fa - fa - mi - re - do)
  [392.0, 0.26],
  [392.0, 0.24],
  [392.0, 0.28],
  [349.23, 0.24],
  [329.63, 0.26],
  [293.66, 0.45],
  [349.23, 0.26],
  [349.23, 0.24],
  [329.63, 0.26],
  [293.66, 0.28],
  [261.63, 0.9],
]

type Blossom = {
  x: number
  y: number
  size: number
  speedY: number
  speedX: number
  angle: number
  spin: number
  opacity: number
  isPeach: boolean
  isFullFlower: boolean // vẽ bông hoa 5 cánh hoặc cánh hoa rơi
}

/** Cành hoa mai vàng rủ góc trên trái */
function ApricotBranchCorner() {
  return (
    <svg viewBox="0 0 220 140" className="w-28 sm:w-44 xl:w-52 h-auto drop-shadow-md select-none" aria-hidden="true">
      {/* Cành gỗ nâu */}
      <path
        d="M0 10 C45 14, 95 28, 165 62 M60 22 C82 48, 92 78, 110 104 M115 40 C145 36, 178 34, 206 42"
        stroke="#78350f"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Bông hoa mai vàng 5 cánh */}
      {[
        { x: 46, y: 24, s: 1 },
        { x: 96, y: 46, s: 1.15 },
        { x: 152, y: 58, s: 0.95 },
        { x: 86, y: 80, s: 0.9 },
        { x: 112, y: 102, s: 0.75 },
        { x: 192, y: 40, s: 0.8 },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x}, ${f.y}) scale(${f.s})`}>
          <circle cx="0" cy="-8" r="6" fill="#facc15" />
          <circle cx="7.5" cy="-2.5" r="6" fill="#fde047" />
          <circle cx="4.5" cy="6.5" r="6" fill="#facc15" />
          <circle cx="-4.5" cy="6.5" r="6" fill="#fde047" />
          <circle cx="-7.5" cy="-2.5" r="6" fill="#facc15" />
          <circle cx="0" cy="0" r="3.5" fill="#ea580c" />
        </g>
      ))}
    </svg>
  )
}

/** Cành hoa đào hồng rủ góc trên phải */
function PeachBranchCorner() {
  return (
    <svg
      viewBox="0 0 220 140"
      className="w-28 sm:w-44 xl:w-52 h-auto drop-shadow-md select-none scale-x-[-1]"
      aria-hidden="true"
    >
      <path
        d="M0 10 C45 14, 95 28, 165 62 M60 22 C82 48, 92 78, 110 104 M115 40 C145 36, 178 34, 206 42"
        stroke="#7c2d12"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {[
        { x: 46, y: 24, s: 1 },
        { x: 96, y: 46, s: 1.15 },
        { x: 152, y: 58, s: 0.95 },
        { x: 86, y: 80, s: 0.9 },
        { x: 112, y: 102, s: 0.75 },
        { x: 192, y: 40, s: 0.8 },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x}, ${f.y}) scale(${f.s})`}>
          <circle cx="0" cy="-8" r="6" fill="#fb7185" />
          <circle cx="7.5" cy="-2.5" r="6" fill="#fda4af" />
          <circle cx="4.5" cy="6.5" r="6" fill="#fb7185" />
          <circle cx="-4.5" cy="6.5" r="6" fill="#fda4af" />
          <circle cx="-7.5" cy="-2.5" r="6" fill="#fb7185" />
          <circle cx="0" cy="0" r="3.2" fill="#fef08a" />
        </g>
      ))}
    </svg>
  )
}

/** Câu đối đỏ chữ vàng dọc hai bên (đậm chất Tết Việt) */
function TetCouplet({ lines }: { lines: string[] }) {
  return (
    <div className="flex flex-col items-center select-none">
      {/* Thanh gỗ treo phía trên */}
      <div className="h-2 w-12 rounded-full bg-amber-500 shadow-sm" />
      <div className="relative flex flex-col items-center gap-1 rounded-b-xl border-2 border-amber-400 bg-linear-to-b from-red-700 via-red-600 to-red-800 px-2.5 py-3 shadow-xl">
        {lines.map((word, idx) => (
          <span key={idx} className="text-[11px] font-black tracking-wider text-amber-200 uppercase leading-tight">
            {word}
          </span>
        ))}
      </div>
      {/* Tua rua vàng phía dưới */}
      <div className="flex gap-1 pt-0.5">
        <span className="h-5 w-0.5 rounded-full bg-amber-400" />
        <span className="h-7 w-0.5 rounded-full bg-red-600" />
        <span className="h-5 w-0.5 rounded-full bg-amber-400" />
      </div>
    </div>
  )
}

const LS_TET_KEY = DECOR_LS_KEYS.ENABLED
const LS_TET_PETALS_KEY = DECOR_LS_KEYS.FX
const LS_TET_MUSIC_KEY = DECOR_LS_KEYS.MUSIC

export default function TetDecor({ isDashboard = false }: { isDashboard?: boolean }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const audioCtxRef = React.useRef<AudioContext | null>(null)
  const musicTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const isPlayingRef = React.useRef(false)
  const userMutedRef = React.useRef(false)

  const [hydrated, setHydrated] = React.useState(false)
  const [tetEnabled, setTetEnabled] = React.useState(true)
  const [petalsEnabled, setPetalsEnabled] = React.useState(true)
  const [visualsEnabled, setVisualsEnabled] = React.useState(true)
  const [musicEnabled, setMusicEnabled] = React.useState(true)

  React.useEffect(() => {
    try {
      const savedTet = localStorage.getItem(LS_TET_KEY)
      const savedPetals = localStorage.getItem(LS_TET_PETALS_KEY)
      const savedVisuals = localStorage.getItem(DECOR_LS_KEYS.VISUALS)
      const savedMusic = localStorage.getItem(LS_TET_MUSIC_KEY)

      const nextTet = savedTet !== 'false'
      const nextPetals = savedPetals !== 'false'
      const nextVisuals = savedVisuals !== 'false'
      const nextMusic = nextTet && savedMusic !== 'false'

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTetEnabled(nextTet)
      setPetalsEnabled(nextPetals)
      setVisualsEnabled(nextVisuals)
      setMusicEnabled(nextMusic)
      userMutedRef.current = !nextMusic
    } catch {
      // Bỏ qua nếu không đọc được localStorage
    } finally {
      setHydrated(true)
    }
  }, [])

  // Hiệu ứng bông hoa mai 5 cánh & cánh hoa đào bay chéo theo gió xuân
  React.useEffect(() => {
    if (!tetEnabled || !petalsEnabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const count = width < 768 ? 22 : 40
    const blossoms: Blossom[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: i % 3 === 0 ? 5.5 + Math.random() * 3.5 : 4 + Math.random() * 3.5,
      speedY: 0.65 + Math.random() * 0.95,
      speedX: 0.35 + Math.random() * 0.55, // gió xuân thổi nhẹ sang phải
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.035,
      opacity: 0.72 + Math.random() * 0.25,
      isPeach: i % 2 === 0,
      isFullFlower: i % 3 === 0,
    }))

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      for (const b of blossoms) {
        b.y += b.speedY
        b.x += b.speedX + Math.sin(b.angle) * 0.4
        b.angle += b.spin

        if (b.y > height + 18) {
          b.y = -18
          b.x = Math.random() * width
        }
        if (b.x > width + 18) b.x = -18

        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(b.angle)

        if (b.isFullFlower) {
          // Vẽ bông hoa 5 cánh (mai vàng hoặc đào hồng)
          const petalColor = b.isPeach ? `rgba(251, 113, 133, ${b.opacity})` : `rgba(250, 204, 21, ${b.opacity})`
          const centerColor = b.isPeach ? '#fef08a' : '#ea580c'

          ctx.fillStyle = petalColor
          for (let k = 0; k < 5; k++) {
            const rad = (k * Math.PI * 2) / 5
            ctx.beginPath()
            ctx.arc(Math.cos(rad) * (b.size * 0.65), Math.sin(rad) * (b.size * 0.65), b.size * 0.45, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.beginPath()
          ctx.arc(0, 0, b.size * 0.28, 0, Math.PI * 2)
          ctx.fillStyle = centerColor
          ctx.fill()
        } else {
          // Cánh hoa rơi mềm mại
          ctx.beginPath()
          ctx.ellipse(0, 0, b.size, b.size * 0.55, 0, 0, Math.PI * 2)
          ctx.fillStyle = b.isPeach ? `rgba(251, 113, 133, ${b.opacity})` : `rgba(250, 204, 21, ${b.opacity})`
          ctx.fill()
        }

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
  }, [tetEnabled, petalsEnabled])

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

    const playNextNote = () => {
      if (!isPlayingRef.current || !audioCtxRef.current) return
      if (ctx.state !== 'running') {
        musicTimerRef.current = setTimeout(playNextNote, 150)
        return
      }

      const [freq, dur] = HAPPY_NEW_YEAR_MELODY[noteIdx]
      noteIdx = (noteIdx + 1) % HAPPY_NEW_YEAR_MELODY.length

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)

      gain.gain.setValueAtTime(0.001, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur * 0.95)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + dur)

      musicTimerRef.current = setTimeout(playNextNote, dur * 1000 + 40)
    }

    ctx.resume().catch(() => {})
    playNextNote()
  }, [])

  React.useEffect(() => {
    if (!hydrated || !tetEnabled || !musicEnabled) {
      stopMusic()
      return
    }

    startMusic()

    const removeUnlockListeners = () => {
      window.removeEventListener('pointerdown', unlockAudio, true)
      window.removeEventListener('click', unlockAudio, true)
      window.removeEventListener('touchstart', unlockAudio, true)
      window.removeEventListener('keydown', unlockAudio, true)
    }

    const unlockAudio = () => {
      if (userMutedRef.current) {
        removeUnlockListeners()
        return
      }
      if (audioCtxRef.current?.state === 'running') {
        removeUnlockListeners()
        return
      }
      stopMusic()
      startMusic()
      const updatedCtx: AudioContext | null = audioCtxRef.current
      if (updatedCtx?.state === 'running') {
        removeUnlockListeners()
      }
    }

    window.addEventListener('pointerdown', unlockAudio, true)
    window.addEventListener('click', unlockAudio, true)
    window.addEventListener('touchstart', unlockAudio, true)
    window.addEventListener('keydown', unlockAudio, true)

    return () => {
      removeUnlockListeners()
      stopMusic()
    }
  }, [hydrated, tetEnabled, musicEnabled, startMusic, stopMusic])

  const handleTogglePetals = () => {
    setPetalsEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(LS_TET_PETALS_KEY, String(next))
      } catch {}
      return next
    })
  }

  const handleToggleVisuals = () => {
    setVisualsEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(DECOR_LS_KEYS.VISUALS, String(next))
      } catch {}
      return next
    })
  }

  const handleToggleMusic = () => {
    if (musicEnabled) {
      userMutedRef.current = true
      stopMusic()
      setMusicEnabled(false)
      try {
        localStorage.setItem(LS_TET_MUSIC_KEY, 'false')
      } catch {}
    } else {
      userMutedRef.current = false
      startMusic()
      setMusicEnabled(true)
      try {
        localStorage.setItem(LS_TET_MUSIC_KEY, 'true')
      } catch {}
    }
  }

  const handleToggleTet = () => {
    if (tetEnabled) {
      userMutedRef.current = true
      stopMusic()
      setMusicEnabled(false)
      setTetEnabled(false)
      try {
        localStorage.setItem(LS_TET_KEY, 'false')
        localStorage.setItem(LS_TET_MUSIC_KEY, 'false')
      } catch {}
    } else {
      setTetEnabled(true)
      setPetalsEnabled(true)
      try {
        localStorage.setItem(LS_TET_KEY, 'true')
        localStorage.setItem(LS_TET_PETALS_KEY, 'true')
      } catch {}
    }
  }

  if (!tetEnabled) {
    return (
      <DecorControlBar
        enabled={false}
        fxEnabled={petalsEnabled}
        visualsEnabled={visualsEnabled}
        musicEnabled={musicEnabled}
        modeLabel="Tết Nguyên Đán"
        modeIcon={<Sparkles className="size-4 text-amber-300" />}
        fxIcon={<Flower2 className="size-4" />}
        containerClassName="border-2 border-amber-400/80 bg-linear-to-r from-red-800 via-red-700 to-red-800 text-amber-100"
        positionClassName={isDashboard ? 'bottom-4 right-4' : undefined}
        onToggleFx={handleTogglePetals}
        onToggleVisuals={handleToggleVisuals}
        onToggleMusic={handleToggleMusic}
        onToggleMode={handleToggleTet}
      />
    )
  }

  return (
    <>
      {/* 1. Viền Tết mảnh ở Dashboard hoặc cành mai/đào ở trang khách */}
      {visualsEnabled &&
        (isDashboard ? (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 inset-x-0 z-60 h-1 bg-linear-to-r from-red-700 via-amber-400 to-pink-500"
          />
        ) : (
          <>
            <div aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-50">
              <ApricotBranchCorner />
            </div>
            <div aria-hidden="true" className="pointer-events-none fixed top-0 right-0 z-50">
              <PeachBranchCorner />
            </div>
          </>
        ))}

      {/* 2. Hiệu ứng hoa mai 5 cánh & cánh hoa đào bay chéo theo gió xuân */}
      {petalsEnabled && (
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]" />
      )}

      {/* 3. Câu đối & lồng đèn đỏ 2 bên (chỉ hiện ở trang khách) */}
      {visualsEnabled && !isDashboard && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed top-1/3 left-1 sm:left-2.5 z-40 scale-75 sm:scale-90 xl:scale-100 origin-left"
          >
            <TetCouplet lines={['CHÚC', 'MỪNG', 'NĂM', 'MỚI']} />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none fixed top-1/3 right-1 sm:right-2.5 z-40 scale-75 sm:scale-90 xl:scale-100 origin-right"
          >
            <TetCouplet lines={['AN', 'KHANG', 'THỊNH', 'VƯỢNG']} />
          </div>
        </>
      )}

      {/* 4. Thanh điều khiển Tết (chỉ icon + tooltip + nút thu gọn) */}
      <DecorControlBar
        enabled={tetEnabled}
        fxEnabled={petalsEnabled}
        visualsEnabled={visualsEnabled}
        musicEnabled={musicEnabled}
        modeLabel="Tết Nguyên Đán"
        modeIcon={<Sparkles className="size-4 text-amber-300" />}
        fxIcon={<Flower2 className="size-4" />}
        containerClassName="border-2 border-amber-400/80 bg-linear-to-r from-red-800 via-red-700 to-red-800 text-amber-100"
        fxActiveClassName="bg-amber-400/25 text-amber-200"
        musicActiveClassName="bg-amber-400 text-red-950 hover:bg-amber-300"
        positionClassName={isDashboard ? 'bottom-4 right-4' : undefined}
        onToggleFx={handleTogglePetals}
        onToggleVisuals={handleToggleVisuals}
        onToggleMusic={handleToggleMusic}
        onToggleMode={handleToggleTet}
      />
    </>
  )
}
