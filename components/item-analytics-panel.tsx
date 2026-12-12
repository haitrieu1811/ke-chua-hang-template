"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  BarChart3,
  Clock,
  Eye,
  Loader2,
  MapPin,
  Monitor,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

import analyticsApis from "@/apis/analytics.api";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

const trafficChartConfig = {
  views: {
    label: "Lượt xem",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

const deviceChartConfig = {
  views: {
    label: "Lượt truy cập",
  },
  Desktop: {
    label: "Desktop",
    color: "var(--chart-1)",
  },
  Mobile: {
    label: "Mobile",
    color: "var(--chart-2)",
  },
  Tablet: {
    label: "Tablet",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  return `${hh}:${mm} · ${dd}/${mo}/${d.getFullYear()}`;
};

type ItemAnalyticsPanelProps = {
  path: string | null;
  itemLabel: string;
};

export default function ItemAnalyticsPanel({
  path,
  itemLabel,
}: ItemAnalyticsPanelProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["item-analytics", path],
    queryFn: () =>
      analyticsApis.getSummary({
        path: path ?? undefined,
        limit: 15,
      }),
    enabled: Boolean(path),
    staleTime: 15 * 1000,
  });

  if (!path) {
    return (
      <Empty className="rounded-2xl border border-border/80 bg-card py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BarChart3 />
          </EmptyMedia>
          <EmptyTitle>Chưa có dữ liệu phân tích truy cập</EmptyTitle>
          <EmptyDescription>
            Hãy lưu {itemLabel} trước. Sau khi được xuất bản và có người truy
            cập, thống kê lượt xem và biểu đồ sẽ hiển thị tại đây.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card py-20 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>Đang tải dữ liệu phân tích truy cập...</span>
      </div>
    );
  }

  const summary = data?.payload;
  const totalViews = summary?.totalViews ?? 0;
  const todayViews = summary?.todayViews ?? 0;
  const uniqueVisitors = summary?.uniqueVisitors ?? 0;
  const dailyViews = summary?.dailyViews ?? [];
  const recentViews = summary?.recentViews ?? [];
  const deviceStats = summary?.deviceStats ?? {
    Desktop: 0,
    Mobile: 0,
    Tablet: 0,
  };
  const totalDevices =
    deviceStats.Desktop + deviceStats.Mobile + deviceStats.Tablet;

  const deviceChartData = [
    { name: "Desktop", views: deviceStats.Desktop, fill: "var(--color-Desktop)" },
    { name: "Mobile", views: deviceStats.Mobile, fill: "var(--color-Mobile)" },
    { name: "Tablet", views: deviceStats.Tablet, fill: "var(--color-Tablet)" },
  ].filter((d) => d.views > 0);

  return (
    <div className="space-y-6">
      {/* 3 Thẻ KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">
              Tổng lượt xem
            </span>
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Eye className="size-4.5" />
            </div>
          </div>
          <div className="mt-2.5 text-3xl font-black text-foreground">
            {totalViews.toLocaleString("vi-VN")}
          </div>
          <p className="mt-1 text-xs font-mono text-muted-foreground truncate">
            {path}
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">
              Lượt xem hôm nay
            </span>
            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Activity className="size-4.5" />
            </div>
          </div>
          <div className="mt-2.5 text-3xl font-black text-foreground">
            {todayViews.toLocaleString("vi-VN")}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Tính từ 00:00 hôm nay
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-muted-foreground">
              Khách duy nhất
            </span>
            <div className="flex size-9 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <Users className="size-4.5" />
            </div>
          </div>
          <div className="mt-2.5 text-3xl font-black text-foreground">
            {uniqueVisitors.toLocaleString("vi-VN")}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Số người dùng khác nhau đã xem
          </p>
        </div>
      </div>

      {/* 2 Biểu đồ: Xu hướng 7 ngày & Thiết bị */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <TrendingUp className="size-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase text-foreground">
                Lượt xem 7 ngày gần nhất
              </h3>
              <p className="text-xs text-muted-foreground">
                Thống kê riêng cho {itemLabel} này
              </p>
            </div>
          </div>

          <ChartContainer
            config={trafficChartConfig}
            className="h-[210px] w-full"
          >
            <AreaChart
              data={dailyViews}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="itemFillViews" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-views)"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-views)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Area
                dataKey="views"
                type="monotone"
                fill="url(#itemFillViews)"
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
              <h3 className="text-sm font-black uppercase text-foreground">
                Thiết bị truy cập
              </h3>
              <p className="text-xs text-muted-foreground">
                Tỷ lệ Desktop, Mobile và Tablet
              </p>
            </div>
          </div>

          {deviceChartData.length === 0 ? (
            <Empty className="py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Monitor />
                </EmptyMedia>
                <EmptyTitle>Chưa có dữ liệu thiết bị</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <ChartContainer
                config={deviceChartConfig}
                className="h-[175px] w-full max-w-[220px]"
              >
                <PieChart>
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent nameKey="name" />}
                  />
                  <Pie
                    data={deviceChartData}
                    dataKey="views"
                    nameKey="name"
                    innerRadius={46}
                    outerRadius={74}
                    paddingAngle={3}
                    strokeWidth={2}
                  >
                    {deviceChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
                {deviceChartData.map((item) => {
                  const pct =
                    totalDevices > 0
                      ? Math.round((item.views / totalDevices) * 100)
                      : 0;
                  return (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <span
                        className="size-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.fill }}
                      />
                      <span className="font-semibold text-foreground">
                        {item.name}:
                      </span>
                      <span className="text-muted-foreground">
                        {item.views} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Lượt truy cập gần đây */}
      <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <div className="border-b border-border/60 px-5 py-4">
          <h3 className="text-sm font-black uppercase text-foreground">
            Lượt truy cập gần đây ({recentViews.length})
          </h3>
        </div>
        {recentViews.length === 0 ? (
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Eye />
              </EmptyMedia>
              <EmptyTitle>Chưa có lượt truy cập nào</EmptyTitle>
              <EmptyDescription>
                Khi có khách xem {itemLabel} này trên website, thông tin sẽ hiển
                thị tại đây.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/60 bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-bold">Thời gian</th>
                  <th className="px-5 py-3 font-bold">IP / Mã khách</th>
                  <th className="px-5 py-3 font-bold">Vị trí</th>
                  <th className="px-5 py-3 font-bold">Thiết bị</th>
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
                    <td className="px-5 py-3 whitespace-nowrap font-mono text-xs text-foreground">
                      {v.ip || "—"} · {v.visitorId.slice(0, 8)}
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
