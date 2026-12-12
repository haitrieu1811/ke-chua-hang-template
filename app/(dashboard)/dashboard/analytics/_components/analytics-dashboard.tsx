"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  BarChart3,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  Loader2,
  MapPin,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  Users,
  X,
} from "lucide-react";

import analyticsApis from "@/apis/analytics.api";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";

const RANGE_OPTIONS = [
  { label: "Hôm nay", days: 1 },
  { label: "7 ngày", days: 7 },
  { label: "30 ngày", days: 30 },
  { label: "Tất cả", days: 0 },
] as const;

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  return `${hh}:${mm} · ${dd}/${mo}/${d.getFullYear()}`;
};

export default function AnalyticsDashboard() {
  const [days, setDays] = React.useState<number>(7);
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["dashboard-analytics", days, debouncedSearch],
    queryFn: () =>
      analyticsApis.getSummary({
        days: days > 0 ? days : undefined,
        search: debouncedSearch.trim() || undefined,
      }),
    refetchInterval: 30 * 1000,
    staleTime: 15 * 1000,
  });

  const summary = data?.payload;
  const totalViews = summary?.totalViews ?? 0;
  const todayViews = summary?.todayViews ?? 0;
  const uniqueVisitors = summary?.uniqueVisitors ?? 0;
  const todayUniqueVisitors = summary?.todayUniqueVisitors ?? 0;
  const deviceStats = summary?.deviceStats ?? {
    Desktop: 0,
    Mobile: 0,
    Tablet: 0,
  };
  const topPages = summary?.topPages ?? [];
  const recentViews = summary?.recentViews ?? [];

  const totalDevices =
    deviceStats.Desktop + deviceStats.Mobile + deviceStats.Tablet;
  const mobilePercent =
    totalDevices > 0
      ? Math.round(
          ((deviceStats.Mobile + deviceStats.Tablet) / totalDevices) * 100,
        )
      : 0;
  const desktopPercent = totalDevices > 0 ? 100 - mobilePercent : 0;

  const maxPageViews = topPages[0]?.views || 1;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            Thống kê lượt truy cập
          </h1>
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
                onClick={() => setDays(opt.days)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                  days === opt.days
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card px-3.5 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <RefreshCw className={cn("size-3.5", isFetching && "animate-spin")} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* 4 Thẻ KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">
              Tổng lượt xem
            </span>
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Eye className="size-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-foreground">
            {isLoading ? "—" : totalViews.toLocaleString("vi-VN")}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Trong khoảng thời gian đã chọn
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">
              Lượt xem hôm nay
            </span>
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Activity className="size-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-foreground">
            {isLoading ? "—" : todayViews.toLocaleString("vi-VN")}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {todayUniqueVisitors} khách truy cập duy nhất hôm nay
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">
              Khách duy nhất
            </span>
            <div className="flex size-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <Users className="size-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-foreground">
            {isLoading ? "—" : uniqueVisitors.toLocaleString("vi-VN")}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Phân biệt theo mã định danh trình duyệt
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">
              Thiết bị truy cập
            </span>
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Smartphone className="size-5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-black text-foreground">
            {isLoading ? "—" : `${mobilePercent}% Mobile`}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {desktopPercent}% Desktop ({deviceStats.Desktop} máy tính ·{" "}
            {deviceStats.Mobile + deviceStats.Tablet} di động)
          </p>
        </div>
      </div>

      {/* Top trang được xem nhiều nhất */}
      <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border/60 px-5 py-4">
          <BarChart3 className="size-4.5 text-primary" />
          <h2 className="text-base font-black uppercase text-foreground">
            Top trang được xem nhiều nhất
          </h2>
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
              <EmptyDescription>
                Chưa có lượt truy cập nào trong khoảng thời gian này.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="divide-y divide-border/60">
            {topPages.map((page, idx) => {
              const widthPercent = Math.max(
                4,
                Math.round((page.views / maxPageViews) * 100),
              );
              return (
                <div
                  key={page.path}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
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
              );
            })}
          </div>
        )}
      </section>

      {/* Nhật ký truy cập gần đây */}
      <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
          <div className="flex items-center gap-2">
            <Globe className="size-4.5 text-orange-500" />
            <h2 className="text-base font-black uppercase text-foreground">
              Nhật ký truy cập gần đây
            </h2>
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
                  onClick={() => setSearch("")}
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
              <EmptyDescription>
                Không tìm thấy lượt truy cập nào khớp với bộ lọc hiện tại.
              </EmptyDescription>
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
                      {v.title && (
                        <p className="truncate text-[11px] text-muted-foreground">
                          {v.title}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <p className="font-mono text-xs font-semibold text-foreground">
                        {v.ip || "—"}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        ID: {v.visitorId.slice(0, 8)}
                      </p>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-xs text-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5 text-primary shrink-0" />
                        <span>
                          {v.city
                            ? v.country && v.country !== "Local"
                              ? `${v.city}, ${v.country}`
                              : v.city
                            : "Không xác định"}
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-foreground">
                        {v.device === "Mobile" ? (
                          <Smartphone className="size-3 text-primary" />
                        ) : v.device === "Tablet" ? (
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
                      {v.referrer || "Trực tiếp"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
