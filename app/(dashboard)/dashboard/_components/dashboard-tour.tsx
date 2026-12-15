'use client'

import * as React from 'react'
import { ArrowLeft, ArrowRight, Check, Compass, X } from 'lucide-react'

const LS_TOUR_DONE_KEY = 'kkp_dashboard_tour_done'

type TourStep = {
  target?: string
  title: string
  description: string
}

const TOUR_STEPS: TourStep[] = [
  {
    title: 'Chào mừng đến với Dashboard Kệ Kim Phú',
    description:
      'Đây là hướng dẫn nhanh (Road Tour) giúp bạn làm quen với các khu vực chính trên trang quản trị chỉ trong 30 giây.',
  },
  {
    target: '[data-tour="sidebar"]',
    title: 'Menu điều hướng chính',
    description:
      'Truy cập nhanh Tổng quan, Sản phẩm, Bài viết, Danh mục, Banner, Yêu cầu báo giá, Lượt truy cập và Cài đặt lễ hội.',
  },
  {
    target: '[data-tour="sidebar-toggle"]',
    title: 'Thu gọn / Mở rộng thanh bên',
    description:
      'Nhấn nút này để thu gọn Sidebar thành chỉ hiển thị icon giúp mở rộng không gian làm việc. Trạng thái sẽ được tự động ghi nhớ.',
  },
  {
    target: '[data-tour="sidebar-footer"]',
    title: 'Xem Website & Đăng xuất',
    description:
      'Mở nhanh trang chủ website khách hàng ở tab mới để kiểm tra thay đổi, hoặc đăng xuất an toàn khỏi phiên quản trị.',
  },
  {
    target: '[data-tour="search"]',
    title: 'Tìm kiếm nhanh',
    description: 'Gõ từ khóa để tìm nhanh sản phẩm, bài viết hoặc mở nhanh các mục chức năng trong Dashboard.',
  },
  {
    target: '[data-tour="online-visitors"]',
    title: 'Số khách đang online trực tiếp',
    description:
      'Hiển thị thời gian thực số lượng khách đang truy cập website (cập nhật tức thì qua Socket.IO). Nhấn vào đây để mở nhanh trang Thống kê lượt truy cập.',
  },
  {
    target: '[data-tour="notifications"]',
    title: 'Thông báo liên hệ & báo giá',
    description: 'Hiển thị số lượng yêu cầu tư vấn mới nhất từ khách hàng gửi trên website để bạn phản hồi kịp thời.',
  },
  {
    target: '[data-tour="theme"]',
    title: 'Chuyển đổi giao diện Sáng / Tối',
    description: 'Chuyển nhanh giữa Light Mode và Dark Mode để làm việc thoải mái hơn trong mọi điều kiện ánh sáng.',
  },
  {
    target: '[data-tour="tour-trigger"]',
    title: 'Xem lại hướng dẫn bất cứ lúc nào',
    description:
      'Bạn đã hoàn tất tham quan Dashboard! Bất cứ khi nào cần xem lại hướng dẫn, hãy nhấn vào nút dấu hỏi (?) này.',
  },
]

interface DashboardTourProps {
  open: boolean
  onClose: () => void
}

export function DashboardTour({ open, onClose }: DashboardTourProps) {
  const [stepIndex, setStepIndex] = React.useState(0)
  const [rect, setRect] = React.useState<DOMRect | null>(null)

  const currentStep = TOUR_STEPS[stepIndex]
  const isFirst = stepIndex === 0
  const isLast = stepIndex === TOUR_STEPS.length - 1

  React.useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStepIndex(0)
    }
  }, [open])

  React.useEffect(() => {
    if (!open) return

    const updateRect = () => {
      if (!currentStep.target) {
        setRect(null)
        return
      }
      const elements = Array.from(document.querySelectorAll(currentStep.target))
      let foundRect: DOMRect | null = null
      for (const el of elements) {
        const r = el.getBoundingClientRect()
        if (r.width > 0 && r.height > 0) {
          foundRect = r
          break
        }
      }
      setRect(foundRect)
    }

    updateRect()
    window.addEventListener('resize', updateRect)
    window.addEventListener('scroll', updateRect, true)
    return () => {
      window.removeEventListener('resize', updateRect)
      window.removeEventListener('scroll', updateRect, true)
    }
  }, [open, currentStep])

  const finishTour = React.useCallback(() => {
    try {
      localStorage.setItem(LS_TOUR_DONE_KEY, 'true')
    } catch {}
    onClose()
  }, [onClose])

  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finishTour()
      else if (e.key === 'ArrowRight') {
        if (isLast) finishTour()
        else setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((i) => Math.max(0, i - 1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, isLast, finishTour])

  if (!open) return null

  const getPopoverStyle = (): React.CSSProperties => {
    if (!rect || typeof window === 'undefined') {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      }
    }

    const cardW = Math.min(360, window.innerWidth - 24)
    const gap = 14

    if (rect.height > window.innerHeight * 0.5 && rect.right + gap + cardW < window.innerWidth) {
      return {
        top: Math.max(24, Math.min(window.innerHeight - 260, 120)),
        left: rect.right + gap,
        width: cardW,
      }
    }

    const placeBelow = rect.bottom + gap + 230 < window.innerHeight
    const top = placeBelow ? rect.bottom + gap : Math.max(16, rect.top - gap - 220)
    const left = Math.max(12, Math.min(window.innerWidth - cardW - 12, rect.left + rect.width / 2 - cardW / 2))

    return { top, left, width: cardW }
  }

  return (
    <div className="fixed inset-0 z-[10000]" role="dialog" aria-modal="true" aria-label="Hướng dẫn sử dụng Dashboard">
      {rect ? (
        <div
          aria-hidden="true"
          className="fixed rounded-2xl transition-all duration-300 pointer-events-none ring-2 ring-primary ring-offset-2 ring-offset-background"
          style={{
            top: rect.top - 6,
            left: rect.left - 6,
            width: rect.width + 12,
            height: rect.height + 12,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.58)',
          }}
        />
      ) : (
        <div aria-hidden="true" className="fixed inset-0 bg-black/60 backdrop-blur-[1px]" onClick={finishTour} />
      )}

      <div
        style={getPopoverStyle()}
        className="fixed z-[10001] w-[calc(100vw-24px)] max-w-[360px] rounded-2xl border border-border bg-card p-5 shadow-2xl transition-all duration-300"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
            <Compass className="size-3.5" />
            <span>
              Bước {stepIndex + 1} / {TOUR_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={finishTour}
            aria-label="Đóng hướng dẫn"
            className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${((stepIndex + 1) / TOUR_STEPS.length) * 100}%` }}
          />
        </div>

        <h3 className="mt-3.5 text-base font-black text-foreground">{currentStep.title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{currentStep.description}</p>

        <div className="mt-5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={finishTour}
            className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            Bỏ qua
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <ArrowLeft className="size-3.5" />
                <span>Trước</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) finishTour()
                else setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            >
              {isLast ? (
                <>
                  <Check className="size-3.5" />
                  <span>Hoàn tất</span>
                </>
              ) : (
                <>
                  <span>Tiếp theo</span>
                  <ArrowRight className="size-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function shouldAutoStartDashboardTour(): boolean {
  try {
    return localStorage.getItem(LS_TOUR_DONE_KEY) !== 'true'
  } catch {
    return false
  }
}
