import type { Metadata } from "next";
import BannerManager from "./_components/banner-manager";

export const metadata: Metadata = {
  title: "Quản Lý Banner & Hero | Dashboard Kệ Kim Phú",
  description:
    "Thay đổi ảnh Hero Carousel trang chủ và banner các trang Giới thiệu, Giải pháp, Sản phẩm, Tin tức, Liên hệ.",
};

export default function DashboardBannerPage() {
  return <BannerManager />;
}
