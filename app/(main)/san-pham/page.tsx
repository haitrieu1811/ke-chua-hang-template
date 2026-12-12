import * as React from "react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ChevronRight, Layers } from "lucide-react";

import { productCategoryApis } from "@/apis/category.api";
import productApis from "@/apis/product.api";
import PageBanner from "@/components/page-banner";
import ProductListClient from "./_components/product-list-client";

export const metadata: Metadata = {
  title: "Hệ Thống Giá Kệ Chứa Hàng Nhà Kho Chuyên Dụng | Kệ Kim Phú",
  description:
    "Kim Phú cung cấp đa dạng kệ Selective, kệ trung tải và kệ V lỗ. Giải pháp tối ưu hóa không gian kho bãi từ kệ tải trọng 300 - 4000 kg/pallet.",
  openGraph: {
    type: "website",
    siteName: "Kệ Kim Phú",
    url: "/san-pham",
    title: "Hệ Thống Giá Kệ Chứa Hàng Nhà Kho Chuyên Dụng | Kệ Kim Phú",
    description:
      "Kim Phú cung cấp đa dạng kệ Selective, kệ trung tải và kệ V lỗ. Giải pháp tối ưu hóa không gian kho bãi từ kệ tải trọng 300 - 4000 kg/pallet.",
  },
};

async function ProductsServerSection() {
  const locale = await getLocale();
  const [productsRes, catsRes] = await Promise.allSettled([
    productApis.list({ isActive: true, languageId: locale }),
    productCategoryApis.list({ isActive: true, languageId: locale }),
  ]);

  const initialProducts =
    productsRes.status === "fulfilled" ? productsRes.value.payload.data : [];
  const initialCategories =
    catsRes.status === "fulfilled" ? catsRes.value.payload.data : [];

  return (
    <ProductListClient
      initialProducts={initialProducts}
      initialCategories={initialCategories}
    />
  );
}

export default async function ProductsPage() {
  const t = await getTranslations("ProductsPage");

  return (
    <div className="bg-background min-h-screen">
      {/* 0. Banner Trang Sản Phẩm */}
      <PageBanner
        pageKey="san-pham"
        alt="Hệ thống kệ kho hàng cho doanh nghiệp - Kệ Kim Phú"
      />

      {/* 1. Header Banner & Breadcrumb */}
      <section className="relative overflow-hidden border-b border-border/80 bg-linear-to-b from-primary/10 via-background to-background py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              {t("breadcrumb.home")}
            </Link>
            <ChevronRight className="size-4" />
            <span className="font-semibold text-foreground">
              {t("breadcrumb.current")}
            </span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary tracking-wider uppercase">
              <Layers className="size-4 text-orange-500" />
              {t("hero.badge")}
            </div>
            <h1 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-5xl">
              {t("hero.titleStart")}{" "}
              <span className="text-primary">{t("hero.titleHighlight")}</span>{" "}
              {t("hero.titleEnd")}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
              {t("hero.desc")}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Danh sách sản phẩm & Bộ lọc (SSR từ Server) */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <React.Suspense fallback={null}>
            <ProductsServerSection />
          </React.Suspense>
        </div>
      </section>
    </div>
  );
}
