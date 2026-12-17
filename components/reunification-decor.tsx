'use client'

import * as React from 'react'
import { Flag, Star } from 'lucide-react'
import { DECOR_LS_KEYS, DecorControlBar } from '@/components/decor-control-bar'

// Giai điệu chuẩn Quốc ca Việt Nam ("Tiến Quân Ca" - giọng Đô trưởng)
const NATIONAL_ANTHEM_MELODY: Array<[number, number]> = [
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

type PeaceParticle = {
  x: number
  y: number
  size: number
  speedX: number
  speedY: number
  wing: number
  opacity: number
  isDove: boolean // chim bồ câu hòa bình hoặc cánh hoa phượng đỏ
}

/** Cờ Tổ quốc góc trên trái */
function VietnamFlagCorner() {
  return (
    <svg viewBox="0 0 150 100" className="w-14 sm:w-22 lg:w-28 h-auto drop-shadow-lg select-none" aria-hidden="true">
      <path d="M8 8 Q45 0 80 10 T142 12 L138 78 Q100 84 68 74 T10 76 Z" fill="#da251d" />
      <polygon points="74,22 79,37 95,37 82,46 87,61 74,52 61,61 66,46 53,37 69,37" fill="#ffff00" />
    </svg>
  )
}

/** Cờ Giải phóng miền Nam (đỏ - xanh dương - sao vàng) góc trên phải */
function LiberationFlagCorner() {
  return (
    <svg viewBox="0 0 150 100" className="w-14 sm:w-22 lg:w-28 h-auto drop-shadow-lg select-none" aria-hidden="true">
      <path d="M8 12 Q45 20 80 10 T142 8 L140 44 Q102 48 72 44 T8 44 Z" fill="#da251d" />
      <path d="M8 44 Q45 48 80 44 T140 44 L138 78 Q100 84 68 74 T10 76 Z" fill="#0066b3" />
      <polygon points="74,22 79,37 95,37 82,46 87,61 74,52 61,61 66,46 53,37 69,37" fill="#ffff00" />
    </svg>
  )
}

/** Minh họa Dinh Độc Lập lịch sử (góc phải trên nút liên hệ) */
function IndependencePalaceSvg() {
  return (
    <svg
      viewBox="0 0 180 118"
      className="w-16 sm:w-24 lg:w-28 h-auto drop-shadow-[0_8px_14px_rgba(0,0,0,0.3)] select-none"
      aria-hidden="true"
    >
      {/* Cột cờ trên nóc Dinh & Cờ Giải phóng */}
      <line x1="90" y1="30" x2="90" y2="6" stroke="#e4e4e7" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M90 7 Q104 4 117 8 L117 15.5 Q104 12 90 15.5 Z" fill="#da251d" />
      <path d="M90 15.5 Q104 12 117 15.5 L117 23 Q104 19.5 90 23 Z" fill="#0066b3" />
      <polygon
        points="103.5,10.5 104.8,14 108.5,14 105.5,16.2 106.6,19.7 103.5,17.5 100.4,19.7 101.5,16.2 98.5,14 102.2,14"
        fill="#ffff00"
      />

      {/* Khối mái tầng thượng & vòm ngang đặc trưng */}
      <rect x="46" y="30" width="88" height="7" rx="1.5" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1" />
      <rect x="18" y="37" width="144" height="8" rx="1.5" fill="#f3f4f6" stroke="#9ca3af" strokeWidth="1" />

      {/* Mặt tiền rèm trúc / lam đá dọc đặc trưng Dinh Độc Lập */}
      <rect x="24" y="45" width="132" height="28" fill="#374151" />
      {[28, 36, 44, 52, 60, 68, 76, 84, 92, 100, 108, 116, 124, 132, 140, 148].map((x) => (
        <rect key={x} x={x} y="45" width="3.8" height="28" rx="0.8" fill="#f9fafb" />
      ))}

      {/* Ban công trung tâm & cột đỡ tầng trệt */}
      <rect x="20" y="73" width="140" height="5" rx="1" fill="#e5e7eb" />
      <rect x="30" y="78" width="120" height="17" fill="#4b5563" />
      {[36, 54, 72, 104, 122, 140].map((x) => (
        <rect key={x} x={x} y="78" width="4.5" height="17" fill="#f3f4f6" />
      ))}
      {/* Sảnh chính giữa */}
      <rect x="78" y="80" width="24" height="15" rx="1" fill="#991b1b" />
      <rect x="85" y="83" width="10" height="12" fill="#fde047" opacity="0.85" />

      {/* Thảm cỏ xanh & lối vào phía trước */}
      <rect x="6" y="95" width="168" height="10" rx="4" fill="#15803d" />
      <ellipse cx="90" cy="100" rx="26" ry="4.5" fill="#e5e7eb" />
      <ellipse cx="90" cy="100" rx="12" ry="2.2" fill="#38bdf8" />
    </svg>
  )
}

/** Minh họa Xe tăng 390 lịch sử húc đổ cổng Dinh Độc Lập */
function Tank390Svg() {
  return (
    <svg
      viewBox="0 0 180 115"
      className="w-16 sm:w-24 lg:w-28 h-auto drop-shadow-[0_8px_14px_rgba(0,0,0,0.35)] select-none"
      aria-hidden="true"
    >
      {/* Cột cờ & Cờ Giải phóng cắm trên tháp pháo */}
      <line x1="68" y1="42" x2="68" y2="8" stroke="#d4d4d8" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M68 10 Q84 6 98 11 L98 20 Q84 16 68 20 Z" fill="#da251d" />
      <path d="M68 20 Q84 16 98 20 L98 29 Q84 25 68 29 Z" fill="#0066b3" />
      <polygon
        points="83,14 84.5,18.2 89,18.2 85.4,20.8 86.8,25 83,22.4 79.2,25 80.6,20.8 77,18.2 81.5,18.2"
        fill="#ffff00"
      />

      {/* Nòng pháo vươn về bên phải */}
      <rect x="96" y="47" width="66" height="6.5" rx="3" fill="#2f4f2f" />
      <rect x="155" y="45.5" width="11" height="9.5" rx="2" fill="#1e3a1e" />
      <rect x="116" y="45.5" width="14" height="9.5" rx="2.5" fill="#3f6212" />

      {/* Tháp pháo (Turret) */}
      <path d="M46 64 C46 46 62 39 82 39 C100 39 112 48 112 64 Z" fill="#365314" stroke="#1a2e05" strokeWidth="2" />
      {/* Nắp tháp pháo */}
      <rect x="66" y="34" width="22" height="5" rx="2.5" fill="#4d7c0f" />
      {/* Số hiệu 390 */}
      <text x="79" y="57" textAnchor="middle" fill="#fef08a" fontSize="12" fontWeight="900" fontFamily="sans-serif">
        390
      </text>

      {/* Thân xe tăng */}
      <path d="M22 64 L132 64 L144 76 L136 84 L18 84 L14 74 Z" fill="#3f6212" stroke="#1a2e05" strokeWidth="2" />
      {/* Chắn bùn & đèn pha */}
      <circle cx="136" cy="70" r="3.5" fill="#fef08a" />
      <rect x="26" y="68" width="22" height="6" rx="2" fill="#4d7c0f" />

      {/* Xích xe tăng */}
      <rect x="18" y="80" width="122" height="24" rx="12" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
      {/* 5 bánh xích */}
      {[32, 55, 78, 101, 124].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="92" r="8.5" fill="#52525b" stroke="#27272a" strokeWidth="2" />
          <circle cx={cx} cy="92" r="3" fill="#a1a1aa" />
        </g>
      ))}
    </svg>
  )
}

const LS_KEY = DECOR_LS_KEYS.ENABLED
const LS_FX_KEY = DECOR_LS_KEYS.FX
const LS_MUSIC_KEY = DECOR_LS_KEYS.MUSIC

export default function ReunificationDecor({ isDashboard = false }: { isDashboard?: boolean }) {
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
      const nextOn = localStorage.getItem(LS_KEY) !== "false";
      const nextFx = localStorage.getItem(LS_FX_KEY) !== "false";
      const nextVisuals = localStorage.getItem(DECOR_LS_KEYS.VISUALS) !== "false";
      const nextMusic = nextOn && localStorage.getItem(LS_MUSIC_KEY) !== "false";
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEnabled(nextOn);
      setFxEnabled(nextFx);
      setVisualsEnabled(nextVisuals);
      setMusicEnabled(nextMusic);
      userMutedRef.current = !nextMusic;
    } catch {
    } finally {
      setHydrated(true)
    }
  }, [])

  // Hiệu ứng chim bồ câu trắng hòa bình bay ngang + cánh hoa phượng đỏ
  React.useEffect(() => {
    if (!enabled || !fxEnabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const count = width < 768 ? 18 : 30
    const items: PeaceParticle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: i % 4 === 0 ? 9 + Math.random() * 5 : 4.5 + Math.random() * 3.5,
      speedX: i % 4 === 0 ? 0.9 + Math.random() * 0.8 : (Math.random() - 0.5) * 0.5,
      speedY: i % 4 === 0 ? -0.25 + Math.random() * 0.3 : 0.7 + Math.random() * 0.8,
      wing: Math.random() * Math.PI * 2,
      opacity: 0.7 + Math.random() * 0.28,
      isDove: i % 4 === 0,
    }))

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      const isDark = document.documentElement.classList.contains('dark')
      for (const p of items) {
        p.wing += 0.08
        p.x += p.speedX
        p.y += p.speedY + Math.sin(p.wing * 0.4) * 0.25

        if (p.x > width + 24) p.x = -24
        if (p.y > height + 24) {
          p.y = -24
          p.x = Math.random() * width
        }
        if (p.y < -24) p.y = height + 24

        ctx.save()
        ctx.translate(p.x, p.y)
        if (p.isDove) {
          // Vẽ chim bồ câu trắng vỗ cánh nhẹ
          const flap = Math.sin(p.wing) * 4
          ctx.strokeStyle = isDark ? `rgba(255, 255, 255, ${p.opacity})` : `rgba(30, 64, 175, ${p.opacity * 0.75})`
          ctx.lineWidth = 2.2
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(-p.size, -flap)
          ctx.quadraticCurveTo(-p.size * 0.4, -p.size * 0.6 - flap, 0, 0)
          ctx.quadraticCurveTo(p.size * 0.4, -p.size * 0.6 - flap, p.size, -flap)
          ctx.stroke()
        } else {
          // Cánh hoa phượng đỏ thắm
          ctx.rotate(p.wing * 0.3)
          ctx.beginPath()
          ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(220, 38, 38, ${p.opacity})`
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
      const [freq, dur] = NATIONAL_ANTHEM_MELODY[noteIdx]
      noteIdx = (noteIdx + 1) % NATIONAL_ANTHEM_MELODY.length

      // Âm sắc Quốc ca trang trọng (triangle + quãng 8 trầm tạo độ dày)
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
        modeLabel="30/4 Giải Phóng"
        modeIcon={<Flag className="size-4 text-yellow-300" />}
        fxIcon={<Star className="size-4" />}
        containerClassName="border-2 border-yellow-400/80 bg-linear-to-r from-red-700 via-red-600 to-blue-700 text-yellow-100"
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
            className="pointer-events-none fixed top-0 inset-x-0 z-60 h-1 bg-linear-to-r from-red-600 via-yellow-400 to-blue-600"
          />
        ) : (
          <>
            <div aria-hidden="true" className="pointer-events-none fixed top-2 left-2 z-50">
              <VietnamFlagCorner />
            </div>
            <div aria-hidden="true" className="pointer-events-none fixed top-2 right-2 z-50">
              <LiberationFlagCorner />
            </div>
          </>
        ))}

      {fxEnabled && (
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]" />
      )}

      {visualsEnabled && !isDashboard && (
        <>
          {/* Xe tăng 390 góc dưới bên trái (trên thanh điều khiển) */}
          <div aria-hidden="true" className="pointer-events-none fixed bottom-16 sm:bottom-20 left-2 sm:left-3 z-40">
            <Tank390Svg />
          </div>

          {/* Dinh Độc Lập góc phải (trên nút liên hệ) */}
          <div aria-hidden="true" className="pointer-events-none fixed bottom-56 sm:bottom-68 right-2 sm:right-3 z-40">
            <IndependencePalaceSvg />
          </div>
        </>
      )}

      <DecorControlBar
        enabled={enabled}
        fxEnabled={fxEnabled}
        visualsEnabled={visualsEnabled}
        musicEnabled={musicEnabled}
        modeLabel="30/4 Giải Phóng"
        modeIcon={<Flag className="size-4 text-yellow-300" />}
        fxIcon={<Star className="size-4" />}
        containerClassName="border-2 border-yellow-400/80 bg-linear-to-r from-red-700 via-red-600 to-blue-700 text-yellow-100"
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
