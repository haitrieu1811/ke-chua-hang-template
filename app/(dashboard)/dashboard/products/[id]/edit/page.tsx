import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductForm from "../../_components/product-form";

export const metadata: Metadata = {
  title: "Chỉnh Sửa Sản Phẩm | Dashboard Kệ Kim Phú",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }
  return <ProductForm productId={numericId} />;
}
