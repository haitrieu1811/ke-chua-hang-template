import type { Metadata } from "next";
import RefreshToken from "@/components/refresh-token";
import SiteDecor from "@/components/site-decor";
import DashboardShell from "./_components/dashboard-shell";

export const metadata: Metadata = {
  title: "Bảng Điều Khiển Quản Trị | Kệ Kim Phú",
  description: "Hệ thống quản trị sản phẩm, bài viết và yêu cầu báo giá Kệ Kim Phú.",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell>
      <RefreshToken />
      <SiteDecor isDashboard />
      {children}
    </DashboardShell>
  );
}
