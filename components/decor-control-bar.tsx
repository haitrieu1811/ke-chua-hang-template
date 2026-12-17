'use client'

import * as React from 'react'
import { useTranslations } from 'next-intl'
import { ChevronLeft, ChevronRight, Eye, EyeOff, MousePointerClick, Power, Volume2, VolumeX } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

export const DECOR_LS_KEYS = {
  ENABLED: 'kkp_decor_enabled',
  FX: 'kkp_decor_fx',
  CLICK_FX: 'kkp_decor_click_fx',
  VISUALS: 'kkp_decor_visuals',
  MUSIC: 'kkp_decor_music',
  COLLAPSED: 'kkp_decor_collapsed',
} as const

interface DecorControlBarProps {
  /** Trạng thái đang bật hay tắt toàn bộ chế độ lễ hội */
  enabled: boolean
  /** Trạng thái đang bật hay ẩn hiệu ứng (tuyết, hoa, pháo hoa...) */
  fxEnabled: boolean
  /** Trạng thái đang hiện hay ẩn các hình ảnh trang trí cố định 2 bên & header */
  visualsEnabled: boolean
  /** Trạng thái đang bật hay tắt nhạc */
  musicEnabled: boolean
  /** Tên chế độ để hiển thị trong tooltip khi bật lại (VD: "Giáng sinh", "Tết Nguyên Đán") */
  modeLabel: string
  /** Icon đại diện cho chế độ (hiển thị khi thu gọn hoặc khi đang tắt chế độ) */
  modeIcon: React.ReactNode
  /** Icon cho nút ẩn/hiện hiệu ứng */
  fxIcon: React.ReactNode
  /** Class màu nền & viền của thanh điều khiển theo từng chủ đề */
  containerClassName: string
  /** Class nút hiệu ứng khi đang bật */
  fxActiveClassName?: string
  /** Class nút nhạc khi đang bật */
  musicActiveClassName?: string
  /** Class vị trí thanh điều khiển (mặc định góc dưới trái, ở dashboard đặt góc dưới phải để tránh sidebar) */
  positionClassName?: string
  onToggleFx: () => void
  onToggleVisuals: () => void
  onToggleMusic: () => void
  onToggleMode: () => void
}

const MODE_LABEL_TO_KEY: Record<
  string,
  'christmas' | 'tet' | 'reunification' | 'midAutumn' | 'nationalDay' | 'kimPhuBirthday'
> = {
  'Giáng Sinh': 'christmas',
  'Tết Nguyên Đán': 'tet',
  '30/4 Giải Phóng': 'reunification',
  'Trung Thu': 'midAutumn',
  'Quốc Khánh 2/9': 'nationalDay',
  'Sinh nhật Kim Phú': 'kimPhuBirthday',
}

export function DecorControlBar({
  enabled,
  fxEnabled,
  visualsEnabled,
  musicEnabled,
  modeLabel,
  modeIcon,
  fxIcon,
  containerClassName,
  musicActiveClassName = 'bg-white text-zinc-900',
  positionClassName = 'bottom-3 left-3 sm:bottom-5 sm:left-5',
  onToggleFx,
  onToggleVisuals,
  onToggleMusic,
  onToggleMode,
}: DecorControlBarProps) {
  const t = useTranslations('DecorControl')
  const modeKey = MODE_LABEL_TO_KEY[modeLabel]
  const translatedModeLabel = modeKey ? t(`modes.${modeKey}`) : modeLabel

  const [collapsed, setCollapsed] = React.useState(false)
  const [clickFxEnabled, setClickFxEnabled] = React.useState(true)

  React.useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(localStorage.getItem(DECOR_LS_KEYS.COLLAPSED) === 'true')
      setClickFxEnabled(localStorage.getItem(DECOR_LS_KEYS.CLICK_FX) !== 'false')
    } catch {}
  }, [])

  const toggleClickFx = () => {
    setClickFxEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(DECOR_LS_KEYS.CLICK_FX, String(next))
      } catch {}
      return next
    })
  }

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem(DECOR_LS_KEYS.COLLAPSED, String(next))
      } catch {}
      return next
    })
  }

  // Khi đang tắt toàn bộ chế độ -> chỉ hiện 1 nút icon bật lại
  if (!enabled) {
    return (
      <TooltipProvider delay={150}>
        <div className={cn('fixed z-50', positionClassName)}>
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  onClick={onToggleMode}
                  aria-label={t('turnOnMode', { mode: translatedModeLabel })}
                  className={cn(
                    'inline-flex size-10 items-center justify-center rounded-full shadow-xl transition-transform hover:scale-105 cursor-pointer',
                    containerClassName,
                  )}
                >
                  {modeIcon}
                </button>
              }
            />
            <TooltipContent side="top" sideOffset={8}>
              {t('turnOnMode', { mode: translatedModeLabel })}
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    )
  }

  // Khi đang thu gọn thanh điều khiển (vẫn giữ nguyên trang trí & nhạc)
  if (collapsed) {
    return (
      <TooltipProvider delay={150}>
        <div className={cn('fixed z-50', positionClassName)}>
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  aria-label={t('expandMenu', { mode: translatedModeLabel })}
                  className={cn(
                    'inline-flex size-10 items-center justify-center rounded-full shadow-xl transition-transform hover:scale-105 cursor-pointer relative',
                    containerClassName,
                  )}
                >
                  {modeIcon}
                  <ChevronRight className="size-3 absolute -right-0.5 bottom-0.5 opacity-80" />
                </button>
              }
            />
            <TooltipContent side="top" sideOffset={8}>
              {t('expandMenu', { mode: translatedModeLabel })}
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    )
  }

  // Thanh điều khiển mở rộng (giữ tên chế độ + các nút chỉ icon kèm tooltip shadcn/ui)
  return (
    <TooltipProvider delay={150}>
      <div
        className={cn(
          'fixed z-50 flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-1.5 shadow-xl max-w-[calc(100vw-1.5rem)]',
          positionClassName,
          containerClassName,
        )}
      >
        <span className="inline-flex items-center gap-1.5 pl-1 pr-1 sm:pr-1.5 text-xs font-extrabold tracking-wide whitespace-nowrap">
          {modeIcon}
          <span className="hidden sm:inline">{translatedModeLabel}</span>
        </span>

        {/* Ẩn / Hiện hiệu ứng */}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={onToggleFx}
                aria-label={fxEnabled ? t('hideFx') : t('showFx')}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-full transition-colors cursor-pointer',
                  fxEnabled ? musicActiveClassName : 'bg-white/15 text-white/80 hover:bg-white/25 hover:text-white',
                )}
              >
                {fxIcon}
              </button>
            }
          />
          <TooltipContent side="top" sideOffset={8}>
            {fxEnabled ? t('hideFx') : t('showFx')}
          </TooltipContent>
        </Tooltip>

        {/* Bật / Tắt hiệu ứng nhấp chuột riêng biệt */}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={toggleClickFx}
                aria-label={clickFxEnabled ? t('hideClickFx') : t('showClickFx')}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-full transition-colors cursor-pointer',
                  clickFxEnabled
                    ? musicActiveClassName
                    : 'bg-white/15 text-white/80 hover:bg-white/25 hover:text-white',
                )}
              >
                <MousePointerClick className="size-4" />
              </button>
            }
          />
          <TooltipContent side="top" sideOffset={8}>
            {clickFxEnabled ? t('hideClickFx') : t('showClickFx')}
          </TooltipContent>
        </Tooltip>

        {/* Ẩn / Hiện hình ảnh trang trí 2 bên & header */}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={onToggleVisuals}
                aria-label={visualsEnabled ? t('hideVisuals') : t('showVisuals')}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-full transition-colors cursor-pointer',
                  visualsEnabled
                    ? musicActiveClassName
                    : 'bg-white/15 text-white/80 hover:bg-white/25 hover:text-white',
                )}
              >
                {visualsEnabled ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
            }
          />
          <TooltipContent side="top" sideOffset={8}>
            {visualsEnabled ? t('hideVisuals') : t('showVisuals')}
          </TooltipContent>
        </Tooltip>

        {/* Tắt / Bật nhạc */}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={musicEnabled ? t('muteMusic') : t('unmuteMusic')}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-full transition-colors cursor-pointer',
                  musicEnabled ? musicActiveClassName : 'bg-white/15 text-white/80 hover:bg-white/25 hover:text-white',
                )}
              >
                {musicEnabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              </button>
            }
          />
          <TooltipContent side="top" sideOffset={8}>
            {musicEnabled ? t('muteMusic') : t('unmuteMusic')}
          </TooltipContent>
        </Tooltip>

        {/* Tắt chế độ lễ hội */}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={onToggleMode}
                aria-label={t('turnOffMode')}
                className="inline-flex size-8 items-center justify-center rounded-full text-white/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
              >
                <Power className="size-4" />
              </button>
            }
          />
          <TooltipContent side="top" sideOffset={8}>
            {t('turnOffMode')}
          </TooltipContent>
        </Tooltip>

        {/* Thu gọn menu (không tắt trang trí) */}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label={t('collapseMenu')}
                className="inline-flex size-8 items-center justify-center rounded-full text-white/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="size-4" />
              </button>
            }
          />
          <TooltipContent side="top" sideOffset={8}>
            {t('collapseMenu')}
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}
