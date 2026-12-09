import type { Metadata } from "next";
import CategoryManager from "../_components/category-manager";

export const metadata: Metadata = {
  title: "Danh Mục Bài Viết | Dashboard Kệ Kim Phú",
};

export default function DashboardPostCategoriesPage() {
  return (
    <CategoryManager
      kind="post"
      title="Danh mục bài viết"
      subtitle="Quản lý danh mục bài viết & tin tức đa ngôn ngữ (Tiếng Việt, English, 中文)."
    />
  );
}
