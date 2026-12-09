"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  Bell,
  ExternalLink,
  FileText,
  ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  Search,
  Settings,
} from "lucide-react";
import authApis from "@/apis/auth.api";
import Logo from "@/components/logo";
import ModeToggle from "@/components/mode-toggle";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import PATH from "@/constants/path";
import { getAccountFromLS } from "@/lib/storage";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Tổng quan", href: PATH.DASHBOARD, icon: LayoutDashboard },
  { label: "Banner & Hero", href: PATH.DASHBOARD_BANNER, icon: ImageIcon },
  { label: "Sản phẩm", href: PATH.DASHBOARD_PRODUCTS, icon: Package },
  { label: "Bài viết & Tin tức", href: PATH.DASHBOARD_POSTS, icon: FileText },
  {
    label: "Yêu cầu báo giá",
    href: PATH.DASHBOARD_QUOTES,
    icon: MessageSquareQuote,
    badge: "5",
  },
  { label: "Cài đặt", href: PATH.DASHBOARD_SETTING, icon: Settings },
];

const subscribeAccount = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

const getAccountSnapshot = () => {
  const account = getAccountFromLS() as
    | { name?: string; username?: string }
    | null
    | undefined;
  return account?.name || account?.username || "";
};

const getServerAccountSnapshot = () => "";

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const accountName = React.useSyncExternalStore(
    subscribeAccount,
    getAccountSnapshot,
    getServerAccountSnapshot,
  );
  const displayName = accountName || "Quản trị viên";
  const initials = getInitials(displayName);

  const logoutMutation = useMutation({
    mutationKey: ["logout"],
    mutationFn: () => authApis.logout(),
    onSuccess: () => {
      toast.add({
        title: "Đăng xuất thành công",
        type: "success",
      });
      router.push("/dang-nhap");
      router.refresh();
    },
    onError: () => {
      toast.add({
        title: "Đăng xuất thất bại",
        description: "Vui lòng thử lại.",
        type: "error",
      });
    },
  });

  const handleLogout = () => {
    if (logoutMutation.isPending) return;
    logoutMutation.mutate();
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        const linkClass = cn(
          "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all",
          active
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        );

        if (isMobile) {
          return (
            <SheetClose
              key={item.href}
              nativeButton={false}
              render={<Link href={item.href} className={linkClass} />}
            >
              <span className="flex items-center gap-3">
                <Icon className="size-4.5 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-bold",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  {item.badge}
                </span>
              )}
            </SheetClose>
          );
        }

        return (
          <Link key={item.href} href={item.href} className={linkClass}>
            <span className="flex items-center gap-3">
              <Icon className="size-4.5 shrink-0" />
              <span>{item.label}</span>
            </span>
            {item.badge && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-bold",
                  active
                    ? "bg-white/20 text-white"
                    : "bg-primary/10 text-primary",
                )}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border/80 bg-card">
        <div className="flex h-16 items-center justify-between border-b border-border/60 px-5">
          <Logo size="sm" />
        </div>

        {renderNavLinks(false)}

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
            <span>
              {logoutMutation.isPending ? "Đang đăng xuất..." : "Đăng xuất"}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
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
                    <Logo size="sm" />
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
                    <span>
                      {logoutMutation.isPending ? "Đang đăng xuất..." : "Đăng xuất"}
                    </span>
                  </button>
                </div>
              </SheetContent>
            </Sheet>

            {/* Search input */}
            <div className="relative hidden sm:block w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="search"
                placeholder="Tìm kiếm sản phẩm, bài viết, khách hàng..."
                className="w-full rounded-xl border border-border/80 bg-background pl-9 pr-4 py-2 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ModeToggle />

            <button
              type="button"
              aria-label="Thông báo"
              className="relative flex size-9 items-center justify-center rounded-xl border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <Bell className="size-4.5" />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" />
            </button>

            <div className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-background px-2.5 py-1.5">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-black text-primary-foreground">
                {initials}
              </div>
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-bold text-foreground">{displayName}</p>
                <p className="text-[11px] text-muted-foreground">Quản trị viên</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
