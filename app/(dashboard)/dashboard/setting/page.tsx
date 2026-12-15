import type { Metadata } from "next";
import SettingsTabs from "./_components/settings-tabs";

export const metadata: Metadata = {
  title: "Cài Đặt Hệ Thống & Tài Khoản | Dashboard Kệ Kim Phú",
};

export default function DashboardSettingsPage() {
  return <SettingsTabs />;
}
