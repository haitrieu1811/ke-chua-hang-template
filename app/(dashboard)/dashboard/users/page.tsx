import type { Metadata } from "next";
import UserManager from "./_components/user-manager";

export const metadata: Metadata = {
  title: "Quản lý người dùng | Quản trị Kệ Kim Phú",
  robots: { index: false, follow: false },
};

export default function DashboardUsersPage() {
  return <UserManager />;
}
