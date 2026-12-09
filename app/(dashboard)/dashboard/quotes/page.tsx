import type { Metadata } from "next";
import ContactManager from "./_components/contact-manager";

export const metadata: Metadata = {
  title: "Yêu cầu liên hệ & báo giá | Quản trị Kệ Kim Phú",
  robots: { index: false, follow: false },
};

export default function DashboardQuotesPage() {
  return <ContactManager />;
}
