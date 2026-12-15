import http from "@/lib/http";

export type PageViewItem = {
  id: number;
  visitorId: string;
  path: string;
  title: string | null;
  referrer: string | null;
  ip: string | null;
  city: string | null;
  country: string | null;
  userAgent: string | null;
  device: string;
  browser: string;
  createdAt: string;
};

export type AnalyticsSummaryResponse = {
  totalViews: number;
  todayViews: number;
  uniqueVisitors: number;
  todayUniqueVisitors: number;
  onlineVisitors: number;
  deviceStats: {
    Desktop: number;
    Mobile: number;
    Tablet: number;
  };
  timeOfDayStats: {
    morning: number;
    noon: number;
    afternoon: number;
    evening: number;
  };
  topPages: Array<{
    path: string;
    views: number;
  }>;
  dailyViews: Array<{
    date: string;
    views: number;
  }>;
  recentViews: PageViewItem[];
  recentTotal: number;
};

const analyticsApis = {
  track: (body: {
    visitorId: string;
    path: string;
    title?: string;
    referrer?: string;
  }) => http.post<{ ok: boolean }>("analytics/track", body),

  heartbeat: (visitorId: string) =>
    http.post<{ ok: boolean; onlineVisitors: number }>("analytics/heartbeat", {
      visitorId,
    }),

  getSummary: (params?: {
    days?: number;
    from?: string;
    to?: string;
    path?: string;
    search?: string;
    limit?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.days !== undefined) query.set("days", String(params.days));
    if (params?.from) query.set("from", params.from);
    if (params?.to) query.set("to", params.to);
    if (params?.path) query.set("path", params.path);
    if (params?.search) query.set("search", params.search);
    if (params?.limit !== undefined) query.set("limit", String(params.limit));
    const qs = query.toString();
    return http.get<AnalyticsSummaryResponse>(
      `analytics/summary${qs ? `?${qs}` : ""}`,
    );
  },
};

export default analyticsApis;
