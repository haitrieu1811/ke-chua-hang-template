import type { Metadata } from "next";
import ComingSoon from "../_components/coming-soon";

export const metadata: Metadata = {
  title: "Cài Đặt Hệ Thống | Dashboard Kệ Kim Phú",
};

export default function DashboardSettingsPage() {
  return (
    <ComingSoon
      title="Cài đặt hệ thống"
      description="Chức năng cấu hình thông tin website, hotline và tài khoản quản trị hiện đang được phát triển."
    />
  );
}
