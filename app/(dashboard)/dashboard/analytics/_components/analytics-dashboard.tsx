'use client'

import * as React from 'react'
import Link from 'next/link'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  Activity,
  BarChart3,
  Calendar as CalendarIcon,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  Loader2,
  MapPin,
  Monitor,
  Moon,
  RefreshCw,
  Search,
  Smartphone,
  Sun,
  Sunrise,
  Sunset,
  Tablet,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts'
import { io } from 'socket.io-client'

import analyticsApis from '@/apis/analytics.api'
import ENV_CONFIG from '@/config'
import { Calendar } from '@/components/ui/calendar'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useDebounce } from '@/hooks/use-debounce'
import { cn } from '@/lib/utils'

const timeOfDayChartConfig = {
  views: {
    label: 'Lượt truy cập',
    color: 'var(--primary)',
  },
} satisfies ChartConfig

const trafficChartConfig = {
  views: {
    label: 'Lượt xem',
    color: 'var(--primary)',
  },
} satisfies ChartConfig

const deviceChartConfig = {
  views: {
    label: 'Lượt truy cập',
  },
  Desktop: {
    label: 'Desktop',
    color: 'var(--chart-1)',
  },
  Mobile: {
    label: 'Mobile',
    color: 'var(--chart-2)',
  },
  Tablet: {
    label: 'Tablet',
    color: 'var(--chart-3)',
  },
} satisfies ChartConfig

const RANGE_OPTIONS = [
  { label: 'Hôm nay', days: 1 },
  { label: '7 ngày', days: 7 },
  { label: '30 ngày', days: 30 },
  { label: 'Tất cả', days: 0 },
] as const

const formatDateTime = (iso: string) => {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const mo = String(d.getMonth() + 1).padStart(2, '0')
  return `${hh}:${mm} · ${dd}/${mo}/${d.getFullYear()}`
}

const formatYmd = (d: Date) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const formatDisplayDate = (d: Date) => {
  const day = String(d.getDate()).padStart(2, '0')
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${day}/${m}/${d.getFullYear()}`
}

const PAGE_SIZE = 20

export default function AnalyticsDashboard() {
  const [days, setDays] = React.useState<number>(1)
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(undefined)
  const [search, setSearch] = React.useState('')
  const [limit, setLimit] = React.useState<number>(PAGE_SIZE)
  const debouncedSearch = useDebounce(search, 350)

  const fromStr = dateRange?.from ? formatYmd(dateRange.from) : undefined
  const toStr = dateRange?.to ? formatYmd(dateRange.to) : dateRange?.from ? formatYmd(dateRange.from) : undefined
  const isCustomRange = Boolean(fromStr)

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLimit(PAGE_SIZE)
  }, [days, fromStr, toStr, debouncedSearch])

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['dashboard-analytics', isCustomRange ? 'custom' : days, fromStr, toStr, debouncedSearch, limit],
    queryFn: () =>
      analyticsApis.getSummary({
        days: !isCustomRange && days > 0 ? days : undefined,
        from: fromStr,
        to: toStr,
        search: debouncedSearch.trim() || undefined,
        limit,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: 15 * 1000,
    staleTime: 10 * 1000,
  })

  const [liveOnlineVisitors, setLiveOnlineVisitors] = React.useState<number | null>(null)

  React.useEffect(() => {
    const socket = io(`${ENV_CONFIG.NEXT_PUBLIC_API_URL}/analytics`, {
      auth: { role: 'dashboard' },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 2000,
    })

    socket.on('online-count', (payload: { onlineVisitors?: number }) => {
      if (typeof payload?.onlineVisitors === 'number') {
        setLiveOnlineVisitors(payload.onlineVisitors)
      }
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  const summary = data?.payload
  const totalViews = summary?.totalViews ?? 0
  const todayViews = summary?.todayViews ?? 0
  const uniqueVisitors = summary?.uniqueVisitors ?? 0
  const todayUniqueVisitors = summary?.todayUniqueVisitors ?? 0
  const onlineVisitors = liveOnlineVisitors ?? summary?.onlineVisitors ?? 0
  const deviceStats = summary?.deviceStats ?? {
    Desktop: 0,
    Mobile: 0,
    Tablet: 0,
  }
  const topPages = summary?.topPages ?? []
  const dailyViews = summary?.dailyViews ?? []
  const recentViews = summary?.recentViews ?? []
  const recentTotal = summary?.recentTotal ?? recentViews.length
  const hasMore = recentViews.length < recentTotal

  const deviceChartData = [
    { name: 'Desktop', views: deviceStats.Desktop, fill: 'var(--color-Desktop)' },
    { name: 'Mobile', views: deviceStats.Mobile, fill: 'var(--color-Mobile)' },
    { name: 'Tablet', views: deviceStats.Tablet, fill: 'var(--color-Tablet)' },
  ].filter((d) => d.views > 0)

  const totalDevices = deviceStats.Desktop + deviceStats.Mobile + deviceStats.Tablet
  const mobilePercent =
    totalDevices > 0 ? Math.round(((deviceStats.Mobile + deviceStats.Tablet) / totalDevices) * 100) : 0
  const desktopPercent = totalDevices > 0 ? 100 - mobilePercent : 0

  const maxPageViews = topPages[0]?.views || 1

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
              Thống kê lượt truy cập
            </h1>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
              </span>
              <span>Đang online: {onlineVisitors.toLocaleString('vi-VN')} khách</span>
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Theo dõi khách truy cập, thiết bị và các trang đang được xem nhiều nhất trên website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-border/80 bg-card p-1">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.days}
                type="button"
                onClick={() => {
                  setDateRange(undefined)
                  setDays(opt.days)
                }}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                  !isCustomRange && days === opt.days
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Date Range Picker shadcn/ui */}
          <Popover>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer',
                    isCustomRange
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border/80 bg-card text-foreground hover:bg-muted',
                  )}
                />
              }
            >
              <CalendarIcon className="size-3.5 shrink-0" />
              <span>
                {dateRange?.from
                  ? dateRange.to && formatYmd(dateRange.from) !== formatYmd(dateRange.to)
                    ? `${formatDisplayDate(dateRange.from)} – ${formatDisplayDate(dateRange.to)}`
                    : formatDisplayDate(dateRange.from)
                  : 'Chọn ngày'}
              </span>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto p-0">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={1}
                disabled={{ after: new Date() }}
              />
              {isCustomRange && (
                <div className="flex justify-end border-t border-border/60 p-2">
                  <button
                    type="button"
                    onClick={() => setDateRange(undefined)}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                  >
                    Xóa ngày chọn
                  </button>
                </div>
              )}
            </PopoverContent>
          </Popover>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card px-3.5 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <RefreshCw className={cn('size-3.5', isFetching && 'animate-spin')} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* 4 Thẻ KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">Tổng lượt xem</span>
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Eye className="size-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-foreground">
            {isLoading ? '—' : totalViews.toLocaleString('vi-VN')}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Trong khoảng thời gian đã chọn</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">Lượt xem hôm nay</span>
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Activity className="size-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-foreground">
            {isLoading ? '—' : todayViews.toLocaleString('vi-VN')}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{todayUniqueVisitors} khách truy cập duy nhất hôm nay</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">Khách duy nhất</span>
            <div className="flex size-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <Users className="size-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-foreground">
            {isLoading ? '—' : uniqueVisitors.toLocaleString('vi-VN')}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Phân biệt theo mã định danh trình duyệt</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">Thiết bị truy cập</span>
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Smartphone className="size-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-foreground">{isLoading ? '—' : `${mobilePercent}% Mobile`}</div>
          <p className="mt-1 text-xs text-muted-foreground">
            {desktopPercent}% Desktop ({deviceStats.Desktop} máy tính · {deviceStats.Mobile + deviceStats.Tablet} di
            động)
          </p>
        </div>
      </div>

      {/* Biểu đồ xu hướng 7 ngày & Phân bổ thiết bị */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <TrendingUp className="size-4.5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black uppercase text-foreground">
                Xu hướng lượt xem 7 ngày qua
              </h2>
              <p className="text-xs text-muted-foreground">Biến động lượt truy cập theo từng ngày gần nhất</p>
            </div>
          </div>

          <ChartContainer config={trafficChartConfig} className="h-[220px] w-full">
            <AreaChart data={dailyViews} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="analyticsFillViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-views)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-views)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
              <Area
                dataKey="views"
                type="monotone"
                fill="url(#analyticsFillViews)"
                stroke="var(--color-views)"
                strokeWidth={2.5}
              />
            </AreaChart>
          </ChartContainer>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Monitor className="size-4.5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black uppercase text-foreground">Phân bổ theo thiết bị</h2>
              <p className="text-xs text-muted-foreground">
                So sánh lượt truy cập từ Máy tính, Điện thoại và Máy tính bảng
              </p>
            </div>
          </div>

          {deviceChartData.length === 0 ? (
            <Empty className="py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Monitor />
                </EmptyMedia>
                <EmptyTitle>Chưa có dữ liệu thiết bị</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <ChartContainer config={deviceChartConfig} className="h-[190px] w-full max-w-[240px]">
                <PieChart>
                  <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="name" />} />
                  <Pie
                    data={deviceChartData}
                    dataKey="views"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    strokeWidth={2}
                  >
                    {deviceChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>

              <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
                {deviceChartData.map((item) => {
                  const pct = totalDevices > 0 ? Math.round((item.views / totalDevices) * 100) : 0
                  return (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <span
                        className="size-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.fill }}
                      />
                      <span className="font-semibold text-foreground">{item.name}:</span>
                      <span className="text-muted-foreground">
                        {item.views} ({pct}%)
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Thống kê lượt truy cập theo buổi trong ngày (Sáng / Trưa / Chiều / Tối) */}
      {(() => {
        const tod = summary?.timeOfDayStats ?? {
          morning: 0,
          noon: 0,
          afternoon: 0,
          evening: 0,
        }
        const todTotal = tod.morning + tod.noon + tod.afternoon + tod.evening
        const todItems = [
          {
            key: 'morning',
            label: 'Buổi sáng',
            range: '05:00 – 11:59',
            views: tod.morning,
            fill: '#f59e0b',
            icon: Sunrise,
            badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
          },
          {
            key: 'noon',
            label: 'Buổi trưa',
            range: '12:00 – 13:59',
            views: tod.noon,
            fill: '#ef4444',
            icon: Sun,
            badgeClass: 'bg-red-500/15 text-red-600 dark:text-red-400',
          },
          {
            key: 'afternoon',
            label: 'Buổi chiều',
            range: '14:00 – 17:59',
            views: tod.afternoon,
            fill: '#f97316',
            icon: Sunset,
            badgeClass: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
          },
          {
            key: 'evening',
            label: 'Buổi tối',
            range: '18:00 – 04:59',
            views: tod.evening,
            fill: '#6366f1',
            icon: Moon,
            badgeClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
          },
        ]

        return (
          <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="size-4.5 text-primary" />
                <h2 className="text-base font-black uppercase text-foreground">
                  Lượt truy cập theo buổi trong ngày
                </h2>
              </div>
              <span className="text-xs text-muted-foreground">
                Tính theo giờ Việt Nam (UTC+7)
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {todItems.map((item) => {
                  const Icon = item.icon
                  const pct = todTotal > 0 ? Math.round((item.views / todTotal) * 100) : 0
                  return (
                    <div
                      key={item.key}
                      className="rounded-xl border border-border/70 bg-muted/25 p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'inline-flex size-8 items-center justify-center rounded-lg',
                            item.badgeClass,
                          )}
                        >
                          <Icon className="size-4" />
                        </span>
                        <span className="text-xs font-bold text-muted-foreground">{pct}%</span>
                      </div>
                      <div>
                        <p className="text-xl font-black text-foreground leading-none">
                          {item.views.toLocaleString('vi-VN')}
                        </p>
                        <p className="mt-1 text-xs font-bold text-foreground">{item.label}</p>
                        <p className="text-[11px] text-muted-foreground">{item.range}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="lg:col-span-7">
                {todTotal === 0 ? (
                  <Empty className="py-10">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Clock />
                      </EmptyMedia>
                      <EmptyTitle>Chưa có dữ liệu theo khung giờ</EmptyTitle>
                      <EmptyDescription>
                        Khi có người truy cập, biểu đồ phân bố theo Sáng / Trưa / Chiều / Tối sẽ hiển thị tại đây.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <ChartContainer config={timeOfDayChartConfig} className="h-[220px] w-full">
                    <BarChart data={todItems} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="views" radius={[8, 8, 0, 0]} maxBarSize={56}>
                        {todItems.map((entry) => (
                          <Cell key={entry.key} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ChartContainer>
                )}
              </div>
            </div>
          </section>
        )
      })()}

      {/* Top trang được xem nhiều nhất */}
      <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border/60 px-5 py-4">
          <BarChart3 className="size-4.5 text-primary" />
          <h2 className="text-base font-black uppercase text-foreground">Top trang được xem nhiều nhất</h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>Đang tải dữ liệu...</span>
          </div>
        ) : topPages.length === 0 ? (
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BarChart3 />
              </EmptyMedia>
              <EmptyTitle>Chưa có dữ liệu lượt xem</EmptyTitle>
              <EmptyDescription>Chưa có lượt truy cập nào trong khoảng thời gian này.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="divide-y divide-border/60">
            {topPages.map((page, idx) => {
              const widthPercent = Math.max(4, Math.round((page.views / maxPageViews) * 100))
              return (
                <div key={page.path} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded bg-muted text-[11px] font-black text-muted-foreground">
                        {idx + 1}
                      </span>
                      <Link
                        href={page.path}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 truncate text-sm font-bold text-foreground hover:text-primary transition-colors"
                      >
                        <span className="truncate">{page.path}</span>
                        <ExternalLink className="size-3 shrink-0 opacity-60" />
                      </Link>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-black text-primary">
                    {page.views} lượt
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Nhật ký truy cập gần đây */}
      <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
          <div className="flex items-center gap-2">
            <Globe className="size-4.5 text-orange-500" />
            <h2 className="text-base font-black uppercase text-foreground">Nhật ký truy cập gần đây</h2>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Lọc theo trang, IP, thành phố..."
              className="w-full rounded-xl border border-border/80 bg-background pl-9 pr-9 py-1.5 text-xs sm:text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {isFetching ? (
              <Loader2 className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 animate-spin text-primary" />
            ) : (
              search.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Xóa từ khóa"
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                >
                  <X className="size-3" />
                </button>
              )
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>Đang tải nhật ký truy cập...</span>
          </div>
        ) : recentViews.length === 0 ? (
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Globe />
              </EmptyMedia>
              <EmptyTitle>Chưa có lượt truy cập nào</EmptyTitle>
              <EmptyDescription>Không tìm thấy lượt truy cập nào khớp với bộ lọc hiện tại.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/60 bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-bold">Thời gian</th>
                  <th className="px-5 py-3 font-bold">Trang đã xem</th>
                  <th className="px-5 py-3 font-bold">Khách / IP</th>
                  <th className="px-5 py-3 font-bold">Vị trí</th>
                  <th className="px-5 py-3 font-bold">Thiết bị</th>
                  <th className="px-5 py-3 font-bold">Nguồn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {recentViews.map((v) => (
                  <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3 whitespace-nowrap text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" />
                        {formatDateTime(v.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3 max-w-xs">
                      <Link
                        href={v.path}
                        target="_blank"
                        className="block truncate font-bold text-foreground hover:text-primary transition-colors"
                      >
                        {v.path}
                      </Link>
                      {v.title && <p className="truncate text-[11px] text-muted-foreground">{v.title}</p>}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <p className="font-mono text-xs font-semibold text-foreground">{v.ip || '—'}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">ID: {v.visitorId.slice(0, 8)}</p>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-xs text-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5 text-primary shrink-0" />
                        <span>
                          {v.city
                            ? v.country && v.country !== 'Local'
                              ? `${v.city}, ${v.country}`
                              : v.city
                            : 'Không xác định'}
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-foreground">
                        {v.device === 'Mobile' ? (
                          <Smartphone className="size-3 text-primary" />
                        ) : v.device === 'Tablet' ? (
                          <Tablet className="size-3 text-orange-500" />
                        ) : (
                          <Monitor className="size-3 text-blue-500" />
                        )}
                        <span>
                          {v.device} · {v.browser}
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-3 max-w-[180px] truncate text-xs text-muted-foreground">
                      {v.referrer || 'Trực tiếp'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Thanh phân trang Tải thêm */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 px-5 py-3.5 bg-muted/20">
              <p className="text-xs text-muted-foreground">
                Đang hiển thị <strong className="text-foreground">{recentViews.length}</strong> /{' '}
                <strong className="text-foreground">{recentTotal}</strong> lượt truy cập
              </p>
              {hasMore && (
                <button
                  type="button"
                  onClick={() => setLimit((prev) => prev + PAGE_SIZE)}
                  disabled={isFetching}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isFetching && <Loader2 className="size-3.5 animate-spin" />}
                  <span>
                    {isFetching
                      ? 'Đang tải...'
                      : `Tải thêm (${Math.min(PAGE_SIZE, recentTotal - recentViews.length)} bản ghi)`}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
