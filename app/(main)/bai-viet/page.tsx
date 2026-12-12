import * as React from "react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { postCategoryApis } from "@/apis/category.api";
import postApis from "@/apis/post.api";
import PageBanner from "@/components/page-banner";
import ArticlesFeed from "./_components/articles-feed";

export const metadata: Metadata = {
  title: "Kiến Thức, Tin Tức & Câu Chuyện Kim Phú | Kệ Kim Phú",
  description:
    "Nơi cập nhật kiến thức về kệ sắt và vật tư công nghiệp, tin tức thị trường, xu hướng ngành cùng những câu chuyện thực tế trong hành trình phục vụ khách hàng của Kim Phú.",
  openGraph: {
    type: "website",
    siteName: "Kệ Kim Phú",
    url: "/bai-viet",
    title: "Kiến Thức, Tin Tức & Câu Chuyện Kim Phú | Kệ Kim Phú",
    description:
      "Nơi cập nhật kiến thức về kệ sắt và vật tư công nghiệp, tin tức thị trường, xu hướng ngành cùng những câu chuyện thực tế trong hành trình phục vụ khách hàng của Kim Phú.",
  },
};

async function ArticlesServerSection() {
  const locale = await getLocale();
  const [postsRes, catsRes] = await Promise.allSettled([
    postApis.list({ isPublished: true, languageId: locale }),
    postCategoryApis.list({ isActive: true, languageId: locale }),
  ]);

  const initialPosts =
    postsRes.status === "fulfilled" ? postsRes.value.payload.data : [];
  const initialCategories =
    catsRes.status === "fulfilled" ? catsRes.value.payload.data : [];

  return (
    <ArticlesFeed
      initialPosts={initialPosts}
      initialCategories={initialCategories}
    />
  );
}

export default async function ArticlesPage() {
  const t = await getTranslations("ArticlesPage");

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background">
      {/* 0. BANNER TRANG TIN TỨC */}
      <PageBanner
        pageKey="tin-tuc"
        alt="Tin tức & Kiến thức kho hàng - Kệ Kim Phú"
      />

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

      {/* 2. DANH SÁCH BÀI VIẾT (SSR từ Server) */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <React.Suspense fallback={null}>
            <ArticlesServerSection />
          </React.Suspense>
        </div>
      </section>
    </div>
  );
}
