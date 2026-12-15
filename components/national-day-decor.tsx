'use client'

import * as React from 'react'
import { Flag, Sparkles } from 'lucide-react'
import { DECOR_LS_KEYS, DecorControlBar } from '@/components/decor-control-bar'

// Giai điệu chuẩn Quốc ca Việt Nam ("Tiến Quân Ca" - giọng Đô trưởng)
const NATIONAL_DAY_MELODY: Array<[number, number]> = [
  // Đoàn quân Việt Nam đi
  [392.0, 0.28],
  [440.0, 0.28],
  [392.0, 0.28],
  [523.25, 0.42],
  [523.25, 0.55],
  // Chung lòng cứu quốc
  [587.33, 0.28],
  [523.25, 0.28],
  [659.25, 0.42],
  [659.25, 0.65],
  // Bước chân dồn vang trên đường gập ghềnh xa
  [587.33, 0.26],
  [523.25, 0.26],
  [440.0, 0.26],
  [523.25, 0.35],
  [523.25, 0.26],
  [440.0, 0.26],
  [392.0, 0.26],
  [329.63, 0.32],
  [392.0, 0.65],
  // Cờ in máu chiến thắng mang hồn nước
  [523.25, 0.28],
  [587.33, 0.28],
  [659.25, 0.36],
  [659.25, 0.28],
  [659.25, 0.35],
  [587.33, 0.28],
  [523.25, 0.32],
  [783.99, 0.65],
  // Súng ngoài xa chen khúc quân hành ca
  [659.25, 0.28],
  [523.25, 0.28],
  [587.33, 0.36],
  [587.33, 0.28],
  [659.25, 0.32],
  [493.88, 0.28],
  [392.0, 0.32],
  [523.25, 0.7],
  // Đường vinh quang xây xác quân thù
  [659.25, 0.28],
  [698.46, 0.28],
  [783.99, 0.4],
  [783.99, 0.28],
  [880.0, 0.38],
  [783.99, 0.28],
  [659.25, 0.65],
  // Thắng gian lao cùng nhau lập chiến khu
  [659.25, 0.26],
  [587.33, 0.26],
  [523.25, 0.35],
  [392.0, 0.28],
  [493.88, 0.28],
  [493.88, 0.28],
  [587.33, 0.35],
  [523.25, 0.65],
  // Vì nhân dân chiến đấu không ngừng
  [659.25, 0.28],
  [698.46, 0.28],
  [783.99, 0.4],
  [783.99, 0.28],
  [880.0, 0.38],
  [783.99, 0.28],
  [587.33, 0.65],
  // Tiến mau ra sa trường
  [659.25, 0.28],
  [587.33, 0.28],
  [523.25, 0.32],
  [523.25, 0.32],
  [392.0, 0.6],
  // Tiến lên! Cùng tiến lên!
  [783.99, 0.36],
  [659.25, 0.5],
  [523.25, 0.28],
  [880.0, 0.38],
  [783.99, 0.65],
  // Nước non Việt Nam ta vững bền
  [659.25, 0.28],
  [587.33, 0.28],
  [392.0, 0.28],
  [587.33, 0.35],
  [587.33, 0.28],
  [659.25, 0.35],
  [523.25, 0.95],
]

type GoldStar = {
  x: number
  y: number
  size: number
  speedY: number
  sway: number
  swaySpeed: number
  angle: number
  spin: number
  opacity: number
}

/** Lá cờ Việt Nam treo nghiêng ở 2 khoảng trống bên trái/phải header */
function TiltedVietnamFlag({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={
        side === 'left'
          ? 'pointer-events-none fixed top-2 left-2 z-50 -rotate-12 origin-top-left'
          : 'pointer-events-none fixed top-2 right-2 z-50 rotate-12 origin-top-right'
      }
    >
      <svg viewBox="0 0 150 100" className="w-14 sm:w-22 lg:w-28 h-auto drop-shadow-lg select-none" aria-hidden="true">
        <path d="M8 8 Q45 0 80 10 T142 12 L138 78 Q100 84 68 74 T10 76 Z" fill="#da251d" />
        <polygon points="74,22 79,37 95,37 82,46 87,61 74,52 61,61 66,46 53,37 69,37" fill="#ffff00" />
      </svg>
    </div>
  )
}

/** Cuộn giấy Bản Tuyên Ngôn Độc Lập (góc phải trên nút liên hệ) */
function DeclarationOfIndependenceScroll() {
  return (
    <div className="flex flex-col items-center w-16 sm:w-20 lg:w-24 select-none drop-shadow-xl">
      {/* Trục cuộn trên */}
      <div className="h-2.5 w-full rounded-full bg-linear-to-r from-amber-800 via-yellow-500 to-amber-800 shadow" />
      {/* Thân cuộn dọc */}
      <div className="flex flex-col items-center gap-1.5 w-[88%] border-x-2 border-amber-500/80 bg-linear-to-b from-amber-50 via-yellow-50 to-amber-100 px-2 py-2.5 text-center">
        <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-red-800 leading-tight">
          Tuyên Ngôn
          <br />
          Độc Lập
        </span>
        {/* Đường kẻ văn bản cách điệu */}
        <div className="flex flex-col gap-1 w-full px-1 my-0.5">
          <span className="h-0.5 w-full rounded-full bg-amber-800/50" />
          <span className="h-0.5 w-5/6 mx-auto rounded-full bg-amber-800/45" />
          <span className="h-0.5 w-full rounded-full bg-amber-800/50" />
          <span className="h-0.5 w-4/5 mx-auto rounded-full bg-amber-800/45" />
        </div>
        {/* Dấu ấn đỏ sao vàng */}
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#dc2626" />
          <polygon
            points="12,4.5 13.8,9.6 19.2,9.6 14.8,12.8 16.5,18 12,14.8 7.5,18 9.2,12.8 4.8,9.6 10.2,9.6"
            fill="#fde047"
          />
        </svg>
        <span className="text-[9px] font-extrabold text-amber-900 tracking-wide">02·09·1945</span>
      </div>
      {/* Trục cuộn dưới */}
      <div className="h-2.5 w-full rounded-full bg-linear-to-r from-amber-800 via-yellow-500 to-amber-800 shadow" />
    </div>
  )
}

/** Minh họa Lăng Chủ tịch Hồ Chí Minh trang nghiêm */
function HoChiMinhMausoleumSvg() {
  return (
    <svg
      viewBox="0 0 180 120"
      className="w-20 sm:w-32 lg:w-40 h-auto drop-shadow-[0_8px_14px_rgba(0,0,0,0.3)] select-none"
      aria-hidden="true"
    >
      {/* Cột cờ Quảng trường Ba Đình bên phải */}
      <line x1="158" y1="108" x2="158" y2="12" stroke="#e4e4e7" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M158 14 Q168 11 177 15 L177 28 Q168 24 158 28 Z" fill="#da251d" />
      <polygon
        points="167.5,17.5 168.5,20.3 171.5,20.3 169.1,22 170,24.8 167.5,23.1 165,24.8 165.9,22 163.5,20.3 166.5,20.3"
        fill="#ffff00"
      />

      {/* Mái tam cấp trên cùng */}
      <rect x="34" y="24" width="96" height="7" rx="1.5" fill="#9ca3af" />
      <rect x="26" y="31" width="112" height="8" rx="1.5" fill="#b4bac2" />

      {/* Diềm đá khắc dòng chữ CHỦ TỊCH HỒ CHÍ MINH */}
      <rect x="20" y="39" width="124" height="16" rx="1.5" fill="#d1d5db" stroke="#6b7280" strokeWidth="1" />
      <text
        x="82"
        y="49.5"
        textAnchor="middle"
        fill="#b91c1c"
        fontSize="7.4"
        fontWeight="900"
        fontFamily="sans-serif"
        letterSpacing="0.4"
      >
        CHỦ TỊCH HỒ-CHÍ-MINH
      </text>

      {/* Hàng cột đá hoa cương */}
      <rect x="24" y="55" width="116" height="33" fill="#4b5563" />
      {[28, 42, 56, 70, 90, 104, 118, 132].map((x) => (
        <rect key={x} x={x} y="55" width="6.5" height="33" fill="#e5e7eb" />
      ))}

      {/* Cửa chính giữa */}
      <rect x="77" y="64" width="12" height="24" rx="1" fill="#7f1d1d" stroke="#facc15" strokeWidth="1" />

      {/* Bậc thềm tam cấp & nền quảng trường */}
      <rect x="16" y="88" width="132" height="7" rx="1" fill="#d1d5db" />
      <rect x="10" y="95" width="144" height="7" rx="1" fill="#9ca3af" />
      <rect x="4" y="102" width="170" height="8" rx="3" fill="#15803d" />
      <rect x="64" y="102" width="38" height="8" fill="#e5e7eb" />
    </svg>
  )
}

const LS_KEY = DECOR_LS_KEYS.ENABLED
const LS_FX_KEY = DECOR_LS_KEYS.FX
const LS_MUSIC_KEY = DECOR_LS_KEYS.MUSIC

export default function NationalDayDecor({ isDashboard = false }: { isDashboard?: boolean }) {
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

  // Hiệu ứng Sao vàng 5 cánh rơi nhẹ nhàng lấp lánh
  React.useEffect(() => {
    if (!enabled || !fxEnabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const count = width < 768 ? 22 : 38
    const stars: GoldStar[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 5 + Math.random() * 6,
      speedY: 0.65 + Math.random() * 0.95,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.02,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      opacity: 0.65 + Math.random() * 0.35,
    }))

    const drawFivePointStar = (r: number) => {
      const innerR = r * 0.42
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? r : innerR
        const a = (Math.PI / 5) * i - Math.PI / 2
        const px = Math.cos(a) * radius
        const py = Math.sin(a) * radius
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      for (const s of stars) {
        s.sway += s.swaySpeed
        s.y += s.speedY
        s.x += Math.sin(s.sway) * 0.55
        s.angle += s.spin

        if (s.y > height + 20) {
          s.y = -20
          s.x = Math.random() * width
        }
        if (s.x > width + 20) s.x = -20
        if (s.x < -20) s.x = width + 20

        ctx.save()
        ctx.translate(s.x, s.y)
        ctx.rotate(s.angle)
        ctx.globalAlpha = s.opacity
        drawFivePointStar(s.size)
        ctx.fillStyle = '#facc15'
        ctx.shadowColor = 'rgba(234, 179, 8, 0.7)'
        ctx.shadowBlur = 6
        ctx.fill()
        ctx.lineWidth = 0.8
        ctx.strokeStyle = 'rgba(185, 28, 28, 0.45)'
        ctx.stroke()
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
      const [freq, dur] = NATIONAL_DAY_MELODY[noteIdx]
      noteIdx = (noteIdx + 1) % NATIONAL_DAY_MELODY.length

      // Âm sắc trang trọng (triangle + quãng 8 trầm tạo độ dày)
      const osc1 = ctx.createOscillator()
      const osc2 = ctx.createOscillator()
      const gain = ctx.createGain()
      osc1.type = 'triangle'
      osc2.type = 'sine'
      osc1.frequency.setValueAtTime(freq, ctx.currentTime)
      osc2.frequency.setValueAtTime(freq / 2, ctx.currentTime)

      gain.gain.setValueAtTime(0.001, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur * 0.94)

      const gain2 = ctx.createGain()
      gain2.gain.setValueAtTime(0.025, ctx.currentTime)

      osc1.connect(gain)
      osc2.connect(gain2)
      gain2.connect(gain)
      gain.connect(ctx.destination)

      osc1.start()
      osc2.start()
      osc1.stop(ctx.currentTime + dur)
      osc2.stop(ctx.currentTime + dur)

      musicTimerRef.current = setTimeout(playNext, dur * 1000 + 40)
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
        modeLabel="Quốc Khánh 2/9"
        modeIcon={<Flag className="size-4 text-yellow-300" />}
        fxIcon={<Sparkles className="size-4" />}
        containerClassName="border-2 border-yellow-400/85 bg-linear-to-r from-red-800 via-red-700 to-red-800 text-yellow-100"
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
            className="pointer-events-none fixed top-0 inset-x-0 z-60 h-1 bg-linear-to-r from-red-700 via-yellow-400 to-red-700"
          />
        ) : (
          <>
            <TiltedVietnamFlag side="left" />
            <TiltedVietnamFlag side="right" />
          </>
        ))}

      {fxEnabled && (
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]" />
      )}

      {visualsEnabled && !isDashboard && (
        <>
          {/* Lăng Chủ tịch Hồ Chí Minh góc dưới bên trái (trên thanh điều khiển) */}
          <div aria-hidden="true" className="pointer-events-none fixed bottom-16 sm:bottom-20 left-2 sm:left-3 z-40">
            <HoChiMinhMausoleumSvg />
          </div>

          {/* Bản Tuyên Ngôn Độc Lập góc phải (trên nút liên hệ) */}
          <div aria-hidden="true" className="pointer-events-none fixed bottom-56 sm:bottom-68 right-2 sm:right-3 z-40">
            <DeclarationOfIndependenceScroll />
          </div>
        </>
      )}

      <DecorControlBar
        enabled={enabled}
        fxEnabled={fxEnabled}
        visualsEnabled={visualsEnabled}
        musicEnabled={musicEnabled}
        modeLabel="Quốc Khánh 2/9"
        modeIcon={<Flag className="size-4 text-yellow-300" />}
        fxIcon={<Sparkles className="size-4" />}
        containerClassName="border-2 border-yellow-400/85 bg-linear-to-r from-red-800 via-red-700 to-red-800 text-yellow-100"
        fxActiveClassName="bg-yellow-400/25 text-yellow-200"
        musicActiveClassName="bg-yellow-400 text-red-950 hover:bg-yellow-300"
        positionClassName={isDashboard ? 'bottom-4 right-4' : undefined}
        onToggleFx={toggleFx}
        onToggleVisuals={toggleVisuals}
        onToggleMusic={toggleMusic}
        onToggleMode={toggleMode}
      />
    </>
  )
}
