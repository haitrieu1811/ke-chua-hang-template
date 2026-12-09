import type { Metadata } from "next";
import ProductForm from "../_components/product-form";

export const metadata: Metadata = {
  title: "Thêm Sản Phẩm | Dashboard Kệ Kim Phú",
};

export default function CreateProductPage() {
  return <ProductForm />;
}
