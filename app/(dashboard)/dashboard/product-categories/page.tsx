import type { Metadata } from "next";
import CategoryManager from "../_components/category-manager";

export const metadata: Metadata = {
  title: "Danh Mục Sản Phẩm | Dashboard Kệ Kim Phú",
};

export default function DashboardProductCategoriesPage() {
  return (
    <CategoryManager
      kind="product"
      title="Danh mục sản phẩm"
      subtitle="Quản lý danh mục sản phẩm đa ngôn ngữ (Tiếng Việt, English, 中文)."
    />
  );
}
