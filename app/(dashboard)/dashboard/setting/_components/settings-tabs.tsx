'use client'

import * as React from 'react'
import { Building2, Settings, Sparkles, UserCog } from 'lucide-react'
import { cn } from '@/lib/utils'
import AccountSettings from './account-settings'
import DecorSettings from './decor-settings'
import InfoSettings from './info-settings'

type SettingsTab = 'decor' | 'info' | 'account'

const TABS: ReadonlyArray<{
  id: SettingsTab
  label: string
  desc: string
  icon: typeof Sparkles
}> = [
  {
    id: 'decor',
    label: 'Trang trí lễ hội',
    desc: 'Hiệu ứng, nhạc nền & hiển thị Dashboard',
    icon: Sparkles,
  },
  {
    id: 'info',
    label: 'Thông tin liên hệ',
    desc: 'Hotline, địa chỉ, email & mạng xã hội',
    icon: Building2,
  },
  {
    id: 'account',
    label: 'Tài khoản & Bảo mật',
    desc: 'Hồ sơ cá nhân & đổi mật khẩu',
    icon: UserCog,
  },
]

export default function SettingsTabs() {
  const [activeTab, setActiveTab] = React.useState<SettingsTab>('decor')

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1.5 border-b border-border/60 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Settings className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
              Cài đặt hệ thống
            </h1>
            <p className="text-sm text-muted-foreground">
              Quản lý giao diện trang trí lễ hội và thông tin tài khoản quản trị.
            </p>
          </div>
        </div>
      </div>

      {/* Bố cục 2 cột trực quan trên desktop, tab ngang trên mobile */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Danh mục cài đặt"
            className="flex flex-row lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center lg:items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer shrink-0 lg:shrink',
                    isActive
                      ? 'border-primary bg-primary/8 text-foreground shadow-xs ring-1 ring-primary/20'
                      : 'border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:bg-muted/40 hover:text-foreground',
                  )}
                >
                  <div
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-lg',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold leading-tight">{tab.label}</p>
                    <p className="hidden lg:block mt-0.5 text-xs text-muted-foreground line-clamp-2">
                      {tab.desc}
                    </p>
                  </div>
                </button>
              )
            })}
          </nav>
        </aside>

        <div className="lg:col-span-9 min-w-0">
          {activeTab === 'decor' && <DecorSettings />}
          {activeTab === 'info' && <InfoSettings />}
          {activeTab === 'account' && <AccountSettings />}
        </div>
      </div>
    </div>
  )
}
