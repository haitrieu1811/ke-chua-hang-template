import type { Metadata } from "next";
import ProductManager from "./_components/product-manager";

export const metadata: Metadata = {
  title: "Quản Lý Sản Phẩm | Dashboard Kệ Kim Phú",
};

export default function DashboardProductsPage() {
  return <ProductManager />;
}
