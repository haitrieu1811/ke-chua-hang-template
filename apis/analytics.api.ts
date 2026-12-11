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
  deviceStats: {
    Desktop: number;
    Mobile: number;
    Tablet: number;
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
};

const analyticsApis = {
  track: (body: {
    visitorId: string;
    path: string;
    title?: string;
    referrer?: string;
  }) => http.post<{ ok: boolean }>("analytics/track", body),

  getSummary: (params?: { days?: number; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.days !== undefined) query.set("days", String(params.days));
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return http.get<AnalyticsSummaryResponse>(
      `analytics/summary${qs ? `?${qs}` : ""}`,
    );
  },
};

export default analyticsApis;
