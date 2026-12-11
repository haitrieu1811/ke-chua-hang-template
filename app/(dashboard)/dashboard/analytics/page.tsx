import type { Metadata } from "next";
import AnalyticsDashboard from "./_components/analytics-dashboard";

export const metadata: Metadata = {
  title: "Thống kê lượt truy cập | Quản trị Kệ Kim Phú",
  robots: { index: false, follow: false },
};

export default function DashboardAnalyticsPage() {
  return <AnalyticsDashboard />;
}
