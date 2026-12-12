import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import PageBanner from "@/components/page-banner";
import SolutionsExplorer from "./_components/solutions-explorer";

export const metadata: Metadata = {
  title: "Giải Pháp Kệ Sắt Tối Ưu Không Gian Lưu Trữ | Kệ Kim Phú",
  description:
    "Từ kho hàng, nhà xưởng đến cửa hàng kinh doanh, Kim Phú cung cấp đa dạng kệ Selective, kệ trung tải và kệ V lỗ. Hỗ trợ tư vấn quy cách và báo giá theo nhu cầu thực tế.",
  openGraph: {
    type: "website",
    siteName: "Kệ Kim Phú",
    url: "/giai-phap",
    title: "Giải Pháp Kệ Sắt Tối Ưu Không Gian Lưu Trữ | Kệ Kim Phú",
    description:
      "Từ kho hàng, nhà xưởng đến cửa hàng kinh doanh, Kim Phú cung cấp đa dạng kệ Selective, kệ trung tải và kệ V lỗ. Hỗ trợ tư vấn quy cách và báo giá theo nhu cầu thực tế.",
  },
};

export default async function SolutionsPage() {
  const t = await getTranslations("SolutionsPage");

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background">
      {/* 0. BANNER TRANG GIẢI PHÁP */}
      <PageBanner
        pageKey="giai-phap"
        alt="Chuyên cung cấp hệ thống kệ sắt - Kệ Kim Phú"
      />

      {/* 1. BREADCRUMB */}
      <section className="border-b border-border/80 bg-muted/30 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Link
              href="/"
              className="hover:text-primary transition-colors font-medium"
            >
              {t("breadcrumb.home")}
            </Link>
            <ChevronRight className="size-4 opacity-50" />
            <span className="text-foreground font-semibold">
              {t("breadcrumb.current")}
            </span>
          </nav>
        </div>
      </section>

      {/* 2. KHÁM PHÁ GIẢI PHÁP THEO NHU CẦU */}
      <SolutionsExplorer />
    </div>
  );
}
