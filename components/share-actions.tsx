'use client'

import * as React from 'react'
import { Check, Link2, Share2 } from 'lucide-react'
import { toast } from '@/components/ui/toast'
import { FacebookIcon } from '@/constants/icon'
import { cn } from '@/lib/utils'

interface ShareActionsProps {
  title?: string
  compact?: boolean
  className?: string
}

export default function ShareActions({ title, compact = false, className }: ShareActionsProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopyUrl = async () => {
    try {
      const url = window.location.href
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.add({
        title: 'Đã sao chép liên kết',
        type: 'success',
      })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.add({
        title: 'Không thể sao chép liên kết',
        type: 'error',
      })
    }
  }

  const handleShareFacebook = () => {
    const url = window.location.href
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}${
      title ? `&quote=${encodeURIComponent(title)}` : ''
    }`
    window.open(shareUrl, '_blank', 'noopener,noreferrer,width=640,height=520')
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2',
        !compact && 'border-t border-border/60 pt-4 gap-2.5',
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground mr-1">
        <Share2 className="size-3.5" />
        <span>Chia sẻ:</span>
      </span>

      <button
        type="button"
        onClick={handleCopyUrl}
        className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3.5 py-2 text-xs font-bold text-foreground hover:border-primary/40 hover:bg-muted transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-emerald-500" />
            <span className="text-emerald-600 dark:text-emerald-400">Đã sao chép</span>
          </>
        ) : (
          <>
            <Link2 className="size-3.5" />
            <span>Sao chép liên kết</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleShareFacebook}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#1877F2]/30 bg-[#1877F2]/10 px-3.5 py-2 text-xs font-bold text-[#1877F2] hover:bg-[#1877F2] hover:text-white transition-colors cursor-pointer"
      >
        <FacebookIcon className="size-3.5" />
        <span>Chia sẻ Facebook</span>
      </button>
    </div>
  )
}
