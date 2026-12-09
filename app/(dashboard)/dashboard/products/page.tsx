import type { Metadata } from "next";
import ComingSoon from "../_components/coming-soon";

export const metadata: Metadata = {
  title: "Quản Lý Sản Phẩm | Dashboard Kệ Kim Phú",
};

export default function DashboardProductsPage() {
  return (
    <ComingSoon
      title="Quản lý Sản phẩm"
      description="Chức năng thêm, sửa, xóa và quản lý đa ngôn ngữ cho sản phẩm hiện đang được phát triển."
    />
  );
}
