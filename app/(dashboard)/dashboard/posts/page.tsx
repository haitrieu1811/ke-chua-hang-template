import type { Metadata } from "next";
import ComingSoon from "../_components/coming-soon";

export const metadata: Metadata = {
  title: "Quản Lý Bài Viết & Tin Tức | Dashboard Kệ Kim Phú",
};

export default function DashboardPostsPage() {
  return (
    <ComingSoon
      title="Quản lý Bài viết & Tin tức"
      description="Chức năng soạn thảo, xuất bản và quản lý bài viết đa ngôn ngữ hiện đang được phát triển."
    />
  );
}
