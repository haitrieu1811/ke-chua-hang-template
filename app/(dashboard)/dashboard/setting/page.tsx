import type { Metadata } from "next";
import AccountSettings from "./_components/account-settings";
import DecorSettings from "./_components/decor-settings";

export const metadata: Metadata = {
  title: "Cài Đặt Hệ Thống & Tài Khoản | Dashboard Kệ Kim Phú",
};

export default function DashboardSettingsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <DecorSettings />
      <AccountSettings />
    </div>
  );
}
