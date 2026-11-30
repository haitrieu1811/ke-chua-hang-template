import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import ArticlesFeed from "./_components/articles-feed";

export const metadata: Metadata = {
  title: "Kiến Thức, Tin Tức & Câu Chuyện Kim Phú | Kệ Kim Phú",
  description:
    "Nơi cập nhật kiến thức về kệ sắt và vật tư công nghiệp, tin tức thị trường, xu hướng ngành cùng những câu chuyện thực tế trong hành trình phục vụ khách hàng của Kim Phú.",
};

export default async function ArticlesPage() {
  const t = await getTranslations("ArticlesPage");

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background">
      {/* 0. BANNER TRANG TIN TỨC */}
      <section className="relative w-full aspect-3/2 overflow-hidden bg-white">
        <img
          src="/images/banner-tin-tuc.jpg"
          alt="Tin tức & Kiến thức kho hàng - Kệ Kim Phú"
          className="block h-full w-full object-contain object-center"
        />
      </section>

      {/* 1. BREADCRUMB GỌN GÀNG */}
      <div className="border-b border-border/80 bg-muted/30 py-3.5">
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
      </div>

      {/* 2. DANH SÁCH BÀI VIẾT HÀNG NGANG 3 CỘT */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ArticlesFeed />
        </div>
      </section>
    </div>
  );
}
