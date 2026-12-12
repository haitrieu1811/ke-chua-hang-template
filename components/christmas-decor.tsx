'use client'

import * as React from 'react'
import { Snowflake, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// Giai điệu "We Wish You a Merry Christmas" nhẹ nhàng theo kiểu hộp nhạc (tần số Hz, thời lượng giây)
const WE_WISH_YOU_MELODY: Array<[number, number]> = [
  // We wish you a Merry Christmas
  [392.0, 0.3],
  [523.25, 0.3],
  [523.25, 0.15],
  [587.33, 0.15],
  [523.25, 0.15],
  [493.88, 0.15],
  [440.0, 0.3],
  [440.0, 0.3],
  // We wish you a Merry Christmas
  [440.0, 0.3],
  [587.33, 0.3],
  [587.33, 0.15],
  [659.25, 0.15],
  [587.33, 0.15],
  [523.25, 0.15],
  [493.88, 0.3],
  [392.0, 0.3],
  // We wish you a Merry Christmas
  [392.0, 0.3],
  [659.25, 0.3],
  [659.25, 0.15],
  [698.46, 0.15],
  [659.25, 0.15],
  [587.33, 0.15],
  [523.25, 0.3],
  [440.0, 0.3],
  // And a Happy New Year!
  [392.0, 0.15],
  [392.0, 0.15],
  [440.0, 0.3],
  [587.33, 0.3],
  [493.88, 0.3],
  [523.25, 0.85],
]

const BULB_COLORS = [
  'bg-red-500 shadow-red-500/80',
  'bg-amber-300 shadow-amber-300/80',
  'bg-emerald-400 shadow-emerald-400/80',
  'bg-sky-400 shadow-sky-400/80',
]

type Flake = {
  x: number
  y: number
  r: number
  speedY: number
  speedX: number
  opacity: number
  wobble: number
}

/** Minh họa Ông già Noel & Hộp quà (bên trái) */
function SantaGiftIllustration() {
  return (
    <svg viewBox="0 0 120 150" className="w-14 sm:w-20 xl:w-24 h-auto drop-shadow-lg select-none" aria-hidden="true">
      {/* Nón Ông già Noel */}
      <path d="M26 56 C30 22, 78 14, 96 42 L84 48 C70 34, 42 36, 36 56 Z" fill="#dc2626" />
      <circle cx="96" cy="44" r="8" fill="#ffffff" />
      <rect x="24" y="50" width="66" height="12" rx="6" fill="#ffffff" />
      {/* Khuôn mặt */}
      <circle cx="57" cy="76" r="22" fill="#fed7aa" />
      {/* Mắt & má hồng */}
      <circle cx="49" cy="72" r="2.6" fill="#1f2937" />
      <circle cx="65" cy="72" r="2.6" fill="#1f2937" />
      <circle cx="43" cy="78" r="4" fill="#fca5a5" opacity="0.7" />
      <circle cx="71" cy="78" r="4" fill="#fca5a5" opacity="0.7" />
      <circle cx="57" cy="78" r="3.5" fill="#ef4444" />
      {/* Râu trắng */}
      <path d="M35 80 C34 106, 80 106, 79 80 C70 86, 44 86, 35 80 Z" fill="#ffffff" />
      {/* Hộp quà phía dưới */}
      <rect x="26" y="102" width="62" height="42" rx="8" fill="#dc2626" />
      <rect x="52" y="102" width="10" height="42" fill="#facc15" />
      <rect x="26" y="118" width="62" height="9" fill="#facc15" />
      <path d="M57 102 C46 92, 38 98, 46 102 Z" fill="#facc15" />
      <path d="M57 102 C68 92, 76 98, 68 102 Z" fill="#facc15" />
    </svg>
  )
}

/** Minh họa Tuần lộc mũi đỏ & Hộp quà xanh (bên phải) */
function ReindeerGiftIllustration() {
  return (
    <svg viewBox="0 0 120 150" className="w-14 sm:w-20 xl:w-24 h-auto drop-shadow-lg select-none" aria-hidden="true">
      {/* Sừng tuần lộc */}
      <path d="M42 48 L32 22 M36 34 L24 30 M39 40 L44 26" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
      <path d="M78 48 L88 22 M84 34 L96 30 M81 40 L76 26" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
      {/* Tai */}
      <ellipse cx="32" cy="58" rx="10" ry="6" transform="rotate(-20 32 58)" fill="#b45309" />
      <ellipse cx="88" cy="58" rx="10" ry="6" transform="rotate(20 88 58)" fill="#b45309" />
      {/* Đầu tuần lộc */}
      <circle cx="60" cy="70" r="24" fill="#b45309" />
      <ellipse cx="60" cy="80" rx="15" ry="11" fill="#fde68a" />
      {/* Mắt & mũi đỏ */}
      <circle cx="51" cy="64" r="2.8" fill="#1f2937" />
      <circle cx="69" cy="64" r="2.8" fill="#1f2937" />
      <circle cx="60" cy="77" r="5.5" fill="#dc2626" />
      <circle cx="58" cy="75" r="1.5" fill="#ffffff" opacity="0.8" />
      {/* Khăn choàng đỏ */}
      <rect x="38" y="92" width="44" height="10" rx="5" fill="#dc2626" />
      {/* Hộp quà xanh lá */}
      <rect x="28" y="102" width="64" height="42" rx="8" fill="#15803d" />
      <rect x="55" y="102" width="10" height="42" fill="#facc15" />
      <rect x="28" y="118" width="64" height="9" fill="#facc15" />
      <circle cx="60" cy="102" r="5" fill="#ef4444" />
    </svg>
  )
}

const LS_CHRISTMAS_KEY = 'kkp_christmas_enabled'
const LS_SNOW_KEY = 'kkp_christmas_snow'
const LS_MUSIC_KEY = 'kkp_christmas_music'

export default function ChristmasDecor() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const audioCtxRef = React.useRef<AudioContext | null>(null)
  const musicTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const isPlayingRef = React.useRef(false)
  const userMutedRef = React.useRef(false)

  const [hydrated, setHydrated] = React.useState(false)
  const [christmasEnabled, setChristmasEnabled] = React.useState(true)
  const [snowEnabled, setSnowEnabled] = React.useState(true)
  const [musicEnabled, setMusicEnabled] = React.useState(true)

  // Đọc trạng thái đã lưu từ localStorage sau khi mount (tránh lỗi Hydration)
  React.useEffect(() => {
    try {
      const savedChristmas = localStorage.getItem(LS_CHRISTMAS_KEY)
      const savedSnow = localStorage.getItem(LS_SNOW_KEY)
      const savedMusic = localStorage.getItem(LS_MUSIC_KEY)

      const nextChristmas = savedChristmas !== 'false'
      const nextSnow = savedSnow !== 'false'
      const nextMusic = nextChristmas && savedMusic !== 'false'

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setChristmasEnabled(nextChristmas)
      setSnowEnabled(nextSnow)
      setMusicEnabled(nextMusic)
      userMutedRef.current = !nextMusic
    } catch {
      // Bỏ qua nếu không truy cập được localStorage
    } finally {
      setHydrated(true)
    }
  }, [])

  // Hiệu ứng tuyết rơi Canvas mượt mà, tự thích ứng Light/Dark mode
  React.useEffect(() => {
    if (!christmasEnabled || !snowEnabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const count = width < 768 ? 38 : 68
    const flakes: Flake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3.2,
      speedY: 0.6 + Math.random() * 1.15,
      speedX: (Math.random() - 0.5) * 0.4,
      opacity: 0.4 + Math.random() * 0.5,
      wobble: Math.random() * Math.PI * 2,
    }))

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      const isDark = document.documentElement.classList.contains('dark')

      for (const f of flakes) {
        f.wobble += 0.015
        f.y += f.speedY
        f.x += f.speedX + Math.sin(f.wobble) * 0.35

        if (f.y > height + 10) {
          f.y = -10
          f.x = Math.random() * width
        }
        if (f.x > width + 10) f.x = -10
        if (f.x < -10) f.x = width + 10

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        if (isDark) {
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`
          ctx.shadowColor = 'rgba(186, 230, 253, 0.8)'
          ctx.shadowBlur = 5
          ctx.fill()
        } else {
          ctx.fillStyle = `rgba(56, 189, 248, ${Math.min(0.85, f.opacity + 0.2)})`
          ctx.shadowColor = 'rgba(14, 165, 233, 0.45)'
          ctx.shadowBlur = 4
          ctx.fill()
          ctx.lineWidth = 0.7
          ctx.strokeStyle = `rgba(2, 132, 199, ${Math.min(0.5, f.opacity)})`
          ctx.stroke()
        }
      }
      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
      ctx.clearRect(0, 0, width, height)
    }
  }, [christmasEnabled, snowEnabled])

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

      const [freq, dur] = WE_WISH_YOU_MELODY[noteIdx]
      noteIdx = (noteIdx + 1) % WE_WISH_YOU_MELODY.length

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

  // Tự động phát nhạc Noel ngay khi vào trang (nếu người dùng không tắt trước đó)
  React.useEffect(() => {
    if (!hydrated || !christmasEnabled || !musicEnabled) {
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
  }, [hydrated, christmasEnabled, musicEnabled, startMusic, stopMusic])

  const handleToggleSnow = () => {
    setSnowEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(LS_SNOW_KEY, String(next))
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

  const handleToggleChristmas = () => {
    if (christmasEnabled) {
      userMutedRef.current = true
      stopMusic()
      setMusicEnabled(false)
      setChristmasEnabled(false)
      try {
        localStorage.setItem(LS_CHRISTMAS_KEY, 'false')
        localStorage.setItem(LS_MUSIC_KEY, 'false')
      } catch {}
    } else {
      setChristmasEnabled(true)
      setSnowEnabled(true)
      try {
        localStorage.setItem(LS_CHRISTMAS_KEY, 'true')
        localStorage.setItem(LS_SNOW_KEY, 'true')
      } catch {}
    }
  }

  if (!christmasEnabled) {
    return (
      <button
        type="button"
        onClick={handleToggleChristmas}
        title="Bật chế độ Giáng Sinh"
        aria-label="Bật chế độ Giáng Sinh"
        className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-card/95 px-3 py-2 text-xs font-bold text-red-600 dark:text-red-400 shadow-lg backdrop-blur-md hover:bg-red-500/10 transition-colors cursor-pointer"
      >
        <Sparkles className="size-3.5 text-amber-500" />
        <span>Bật Noel</span>
      </button>
    )
  }

  return (
    <>
      {/* 1. Dây đèn Noel lung linh mỏng ở mép trên cùng */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-60 flex justify-around overflow-hidden px-2"
      >
        {Array.from({ length: 20 }).map((_, idx) => (
          <span
            key={idx}
            className={cn('mt-0.5 size-2 rounded-full shadow-md animate-pulse', BULB_COLORS[idx % BULB_COLORS.length])}
            style={{
              animationDelay: `${(idx % 4) * 350}ms`,
              animationDuration: '2.2s',
            }}
          />
        ))}
      </div>

      {/* 2. Hiệu ứng tuyết rơi toàn màn hình */}
      {snowEnabled && <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40" />}

      {/* 3. Decor cố định 2 bên trái/phải (hiển thị cả mobile & desktop, không che nút liên hệ) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-20 left-2 sm:left-3 z-40 flex flex-col items-center animate-bounce"
        style={{ animationDuration: '3.8s' }}
      >
        <SantaGiftIllustration />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-64 sm:bottom-72 right-2 sm:right-3 z-40 flex flex-col items-center animate-bounce"
        style={{ animationDuration: '4.2s', animationDelay: '400ms' }}
      >
        <ReindeerGiftIllustration />
      </div>

      {/* 4. Thanh điều khiển Noel gọn đẹp góc dưới bên trái */}
      <div className="fixed bottom-5 left-5 z-50 flex items-center gap-1.5 rounded-full border border-red-500/35 bg-card/95 px-3 py-1.5 shadow-lg backdrop-blur-md">
        <span className="inline-flex items-center gap-1 pr-1 text-xs font-extrabold text-red-600 dark:text-red-400">
          <Sparkles className="size-3.5 text-amber-500" />
          <span className="hidden sm:inline">Giáng Sinh</span>
        </span>

        <button
          type="button"
          onClick={handleToggleSnow}
          title={snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
          aria-label={snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
          className={cn(
            'inline-flex size-8 items-center justify-center rounded-full transition-colors cursor-pointer',
            snowEnabled ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400' : 'text-muted-foreground hover:bg-muted',
          )}
        >
          <Snowflake className="size-4" />
        </button>

        <button
          type="button"
          onClick={handleToggleMusic}
          title={musicEnabled ? 'Tắt nhạc Noel' : 'Bật nhạc Noel'}
          aria-label={musicEnabled ? 'Tắt nhạc Noel' : 'Bật nhạc Noel'}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer',
            musicEnabled
              ? 'bg-red-500/15 text-red-600 dark:text-red-400 hover:bg-red-500/25'
              : 'bg-muted text-muted-foreground hover:text-foreground',
          )}
        >
          {musicEnabled ? (
            <>
              <Volume2 className="size-3.5" />
              <span className="hidden sm:inline">Tắt nhạc</span>
            </>
          ) : (
            <>
              <VolumeX className="size-3.5" />
              <span className="hidden sm:inline">Bật nhạc</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleToggleChristmas}
          title="Tắt chế độ Giáng Sinh"
          aria-label="Tắt chế độ Giáng Sinh"
          className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/15 hover:text-destructive transition-colors cursor-pointer"
        >
          <X className="size-4" />
        </button>
      </div>
    </>
  )
}
