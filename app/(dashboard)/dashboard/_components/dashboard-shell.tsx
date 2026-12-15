'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  BarChart3,
  Bell,
  ChevronRight,
  ExternalLink,
  FileText,
  HelpCircle,
  ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Users,
} from 'lucide-react'
import authApis from '@/apis/auth.api'
import contactApis from '@/apis/contact.api'
import Logo from '@/components/logo'
import ModeToggle from '@/components/mode-toggle'
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { toast } from '@/components/ui/toast'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import PATH from '@/constants/path'
import { RoleName } from '@/constants/role'
import { getAccountFromLS } from '@/lib/storage'
import DashboardSearch from './dashboard-search'
import { DashboardTour, shouldAutoStartDashboardTour } from './dashboard-tour'
import { cn } from '@/lib/utils'

type NavChild = {
  label: string
  href: string
}

type NavItem = {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
  adminOnly?: boolean
  children?: NavChild[]
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Tổng quan', href: PATH.DASHBOARD, icon: LayoutDashboard },
  { label: 'Lượt truy cập', href: PATH.DASHBOARD_ANALYTICS, icon: BarChart3 },
  { label: 'Banner & Hero', href: PATH.DASHBOARD_BANNER, icon: ImageIcon },
  {
    label: 'Sản phẩm',
    href: PATH.DASHBOARD_PRODUCTS,
    icon: Package,
    children: [
      { label: 'Danh sách sản phẩm', href: PATH.DASHBOARD_PRODUCTS },
      { label: 'Thêm sản phẩm', href: `${PATH.DASHBOARD_PRODUCTS}/create` },
      { label: 'Danh mục sản phẩm', href: PATH.DASHBOARD_PRODUCT_CATEGORIES },
    ],
  },
  {
    label: 'Bài viết & Tin tức',
    href: PATH.DASHBOARD_POSTS,
    icon: FileText,
    children: [
      { label: 'Danh sách bài viết', href: PATH.DASHBOARD_POSTS },
      { label: 'Viết bài mới', href: `${PATH.DASHBOARD_POSTS}/create` },
      { label: 'Danh mục bài viết', href: PATH.DASHBOARD_POST_CATEGORIES },
    ],
  },
  {
    label: 'Yêu cầu báo giá',
    href: PATH.DASHBOARD_QUOTES,
    icon: MessageSquareQuote,
  },
  {
    label: 'Người dùng',
    href: PATH.DASHBOARD_USERS,
    icon: Users,
    adminOnly: true,
  },
  { label: 'Cài đặt', href: PATH.DASHBOARD_SETTING, icon: Settings },
]

const subscribeAccount = (callback: () => void) => {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

const getAccountSnapshot = () => {
  const account = getAccountFromLS() as { name?: string; username?: string } | null | undefined
  return account?.name || account?.username || ''
}

const getServerAccountSnapshot = () => ''

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'AD'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false)
  const [notifOpen, setNotifOpen] = React.useState(false)
  const [tourOpen, setTourOpen] = React.useState(false)

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('kkp_dashboard_sidebar_collapsed')
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved === 'true') setSidebarCollapsed(true)
    } catch {
      // Bỏ qua nếu không truy cập được localStorage
    }
    if (shouldAutoStartDashboardTour()) {
      const timer = setTimeout(() => setTourOpen(true), 600)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleToggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('kkp_dashboard_sidebar_collapsed', String(next))
      } catch {
        // Bỏ qua nếu không lưu được
      }
      return next
    })
  }

  const { data: meData } = useQuery({
    queryKey: ['dashboard-me'],
    queryFn: () => authApis.getProfile(),
    staleTime: 60 * 1000,
  })

  const currentRole = (meData?.payload as { role?: RoleName } | undefined)?.role
  const isAdmin = currentRole === RoleName.ADMIN

  const { data: contactsNotifData } = useQuery({
    queryKey: ['dashboard-contacts-notif'],
    queryFn: () => contactApis.list(),
    refetchInterval: 30 * 1000,
    staleTime: 15 * 1000,
  })

  const unreadContactsCount = contactsNotifData?.payload?.unreadCount ?? 0
  const recentContacts = (contactsNotifData?.payload?.data ?? []).slice(0, 5)

  const visibleNavItems = React.useMemo(
    () =>
      NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin).map((item) =>
        item.href === PATH.DASHBOARD_QUOTES && unreadContactsCount > 0
          ? { ...item, badge: String(unreadContactsCount) }
          : item,
      ),
    [isAdmin, unreadContactsCount],
  )
  const accountName = React.useSyncExternalStore(subscribeAccount, getAccountSnapshot, getServerAccountSnapshot)
  const displayName = accountName || 'Quản trị viên'
  const initials = getInitials(displayName)

  const logoutMutation = useMutation({
    mutationKey: ['logout'],
    mutationFn: () => authApis.logout(),
    onSuccess: () => {
      toast.add({
        title: 'Đăng xuất thành công',
        type: 'success',
      })
      router.push(PATH.LOGIN)
      router.refresh()
    },
    onError: () => {
      toast.add({
        title: 'Đăng xuất thất bại',
        description: 'Vui lòng thử lại.',
        type: 'error',
      })
    },
  })

  const handleLogout = () => {
    if (logoutMutation.isPending) return
    logoutMutation.mutate()
  }

  const isItemActive = (item: NavItem) => {
    if (item.href === PATH.DASHBOARD) return pathname === PATH.DASHBOARD
    if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
      return true
    }
    if (item.children) {
      return item.children.some((c) => pathname === c.href || pathname.startsWith(`${c.href}/`))
    }
    return false
  }

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 px-3 py-4">
      {visibleNavItems.map((item) => {
        const Icon = item.icon
        const active = isItemActive(item)
        const linkClass = cn(
          'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all',
          active
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )

        if (isMobile) {
          return (
            <div key={item.href} className="space-y-1">
              <SheetClose nativeButton={false} render={<Link href={item.href} className={linkClass} />}>
                <span className="flex items-center gap-3">
                  <Icon className="size-4.5 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-bold',
                      active ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary',
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </SheetClose>
              {item.children && (
                <div className="ml-4 space-y-1 border-l-2 border-border/60 pl-2.5">
                  {item.children.map((sub) => (
                    <SheetClose
                      key={sub.href}
                      nativeButton={false}
                      render={
                        <Link
                          href={sub.href}
                          className={cn(
                            'block rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                            pathname === sub.href
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                          )}
                        />
                      }
                    >
                      {sub.label}
                    </SheetClose>
                  ))}
                </div>
              )}
            </div>
          )
        }

        if (item.children) {
          return (
            <div key={item.href} className="group/nav relative">
              <Link
                href={item.href}
                title={sidebarCollapsed ? item.label : undefined}
                className={cn(linkClass, sidebarCollapsed && 'justify-center px-2')}
              >
                <span className="flex items-center gap-3">
                  <Icon className="size-4.5 shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </span>
                {!sidebarCollapsed && (
                  <ChevronRight className="size-4 opacity-70 transition-transform group-hover/nav:translate-x-0.5" />
                )}
              </Link>

              {/* Submenu hiện ra khi hover */}
              <div className="invisible opacity-0 pointer-events-none group-hover/nav:visible group-hover/nav:opacity-100 group-hover/nav:pointer-events-auto absolute left-full top-0 z-60 pl-2 transition-all duration-150">
                <div className="w-56 rounded-2xl border border-border/80 bg-card p-1.5 shadow-xl space-y-0.5">
                  {sidebarCollapsed && (
                    <div className="px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-muted-foreground border-b border-border/60 mb-1">
                      {item.label}
                    </div>
                  )}
                  {item.children.map((sub) => {
                    const subActive = pathname === sub.href
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className={cn(
                          'block rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                          subActive
                            ? 'bg-primary/10 text-primary font-bold'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )}
                      >
                        {sub.label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        }

        const linkElement = (
          <Link href={item.href} className={cn(linkClass, sidebarCollapsed && 'relative justify-center px-2')}>
            <span className="flex items-center gap-3">
              <Icon className="size-4.5 shrink-0" />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </span>
            {item.badge &&
              (sidebarCollapsed ? (
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-orange-500" />
              ) : (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-bold',
                    active ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary',
                  )}
                >
                  {item.badge}
                </span>
              ))}
          </Link>
        )

        if (sidebarCollapsed) {
          return (
            <Tooltip key={item.href}>
              <TooltipTrigger render={linkElement} />
              <TooltipContent side="right" sideOffset={10}>
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                    {item.badge}
                  </span>
                )}
              </TooltipContent>
            </Tooltip>
          )
        }

        return <React.Fragment key={item.href}>{linkElement}</React.Fragment>
      })}
    </nav>
  )

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Sidebar Desktop */}
      <TooltipProvider delay={150}>
        <aside
          data-tour="sidebar"
          className={cn(
            'hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-40 border-r border-border/80 bg-card transition-all duration-200',
            sidebarCollapsed ? 'lg:w-20' : 'lg:w-64',
          )}
        >
          <div
            className={cn(
              'flex h-16 items-center border-b border-border/60',
              sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4',
            )}
          >
            {!sidebarCollapsed && <Logo size="sm" href={PATH.DASHBOARD} />}
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    data-tour="sidebar-toggle"
                    onClick={handleToggleSidebar}
                    aria-label={sidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
                    className="inline-flex size-9 items-center justify-center rounded-xl border border-border/80 bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer shrink-0"
                  />
                }
              >
                {sidebarCollapsed ? <PanelLeftOpen className="size-4.5" /> : <PanelLeftClose className="size-4.5" />}
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                {sidebarCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
              </TooltipContent>
            </Tooltip>
          </div>

          {renderNavLinks(false)}

          <div className="border-t border-border/60 p-3 space-y-1">
            {sidebarCollapsed ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Link
                      href="/"
                      target="_blank"
                      data-tour="view-website"
                      className="flex items-center justify-center rounded-xl px-2 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    />
                  }
                >
                  <ExternalLink className="size-4 shrink-0" />
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={10}>
                  Xem website
                </TooltipContent>
              </Tooltip>
            ) : (
              <Link
                href="/"
                target="_blank"
                data-tour="view-website"
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <ExternalLink className="size-4 shrink-0" />
                <span>Xem website</span>
              </Link>
            )}

            {sidebarCollapsed ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      data-tour="logout"
                      onClick={handleLogout}
                      disabled={logoutMutation.isPending}
                      className="flex w-full items-center justify-center rounded-xl px-2 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-60 transition-colors cursor-pointer"
                    />
                  }
                >
                  {logoutMutation.isPending ? (
                    <Loader2 className="size-4 shrink-0 animate-spin" />
                  ) : (
                    <LogOut className="size-4 shrink-0" />
                  )}
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={10}>
                  {logoutMutation.isPending ? 'Đang đăng xuất...' : 'Đăng xuất'}
                </TooltipContent>
              </Tooltip>
            ) : (
              <button
                type="button"
                data-tour="logout"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {logoutMutation.isPending ? (
                  <Loader2 className="size-4 shrink-0 animate-spin" />
                ) : (
                  <LogOut className="size-4 shrink-0" />
                )}
                <span>{logoutMutation.isPending ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
              </button>
            )}
          </div>
        </aside>
      </TooltipProvider>

      {/* Main Column */}
      <div
        className={cn(
          'flex flex-1 flex-col min-w-0 transition-all duration-200',
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64',
        )}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border/80 bg-card/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Mobile menu trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                aria-label="Mở menu quản trị"
                className="inline-flex lg:hidden size-9 items-center justify-center rounded-xl border border-border/80 bg-background text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0 flex flex-col">
                <SheetHeader className="border-b border-border/60 px-5 py-4 text-left">
                  <SheetTitle>
                    <Logo size="sm" href={PATH.DASHBOARD} />
                  </SheetTitle>
                </SheetHeader>
                {renderNavLinks(true)}
                <div className="border-t border-border/60 p-3 space-y-1">
                  <Link
                    href="/"
                    target="_blank"
                    className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  >
                    <ExternalLink className="size-4 shrink-0" />
                    <span>Xem website</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                    className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {logoutMutation.isPending ? (
                      <Loader2 className="size-4 shrink-0 animate-spin" />
                    ) : (
                      <LogOut className="size-4 shrink-0" />
                    )}
                    <span>{logoutMutation.isPending ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
                  </button>
                </div>
              </SheetContent>
            </Sheet>

            {/* Search input */}
            <div data-tour="search" className="flex-1 max-w-md">
              <DashboardSearch />
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <TooltipProvider delay={150}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      data-tour="tour-trigger"
                      onClick={() => setTourOpen(true)}
                      aria-label="Hướng dẫn sử dụng Dashboard"
                      className="inline-flex size-9 items-center justify-center rounded-xl border border-border/80 bg-background text-muted-foreground hover:text-primary hover:bg-muted transition-colors cursor-pointer"
                    >
                      <HelpCircle className="size-4.5" />
                    </button>
                  }
                />
                <TooltipContent side="bottom" sideOffset={8}>
                  Hướng dẫn sử dụng (Road Tour)
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div data-tour="theme">
              <ModeToggle />
            </div>

            <div className="relative" data-tour="notifications">
              <button
                type="button"
                aria-label="Thông báo"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative flex size-9 items-center justify-center rounded-xl border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <Bell className="size-4.5" />
                {unreadContactsCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex min-w-4.5 h-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-black text-primary-foreground">
                    {unreadContactsCount > 9 ? '9+' : unreadContactsCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-border/80 bg-card shadow-xl z-50 overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
                      <span className="text-sm font-bold text-foreground">
                        Thông báo liên hệ ({unreadContactsCount})
                      </span>
                      <Link
                        href={PATH.DASHBOARD_QUOTES}
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        Xem tất cả
                      </Link>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-border/60">
                      {recentContacts.length === 0 ? (
                        <p className="py-6 text-center text-xs text-muted-foreground">Chưa có thông báo liên hệ mới.</p>
                      ) : (
                        recentContacts.map((c) => (
                          <Link
                            key={c.id}
                            href={PATH.DASHBOARD_QUOTES}
                            onClick={() => setNotifOpen(false)}
                            className={cn(
                              'block px-4 py-3 transition-colors hover:bg-muted/50',
                              !c.isRead && 'bg-primary/5',
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-foreground truncate">{c.fullName}</span>
                              {!c.isRead && <span className="size-2 rounded-full bg-primary shrink-0" />}
                            </div>
                            <p className="mt-0.5 text-xs text-muted-foreground">SĐT: {c.phone}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-background px-2.5 py-1.5">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-black text-primary-foreground">
                {initials}
              </div>
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-bold text-foreground">{displayName}</p>
                <p className="text-[11px] text-muted-foreground">
                  {isAdmin ? 'Quản trị viên (Admin)' : 'Quản lý (Manager)'}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main data-tour="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Road Tour hướng dẫn sử dụng Dashboard */}
      <DashboardTour open={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  )
}
