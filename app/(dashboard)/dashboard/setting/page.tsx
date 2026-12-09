import type { Metadata } from "next";
import AccountSettings from "./_components/account-settings";

export const metadata: Metadata = {
  title: "Cài Đặt Tài Khoản | Dashboard Kệ Kim Phú",
};

export default function DashboardSettingsPage() {
  return <AccountSettings />;
}
