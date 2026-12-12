"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { BookOpen, ImageIcon, Loader2, Search, X } from "lucide-react";

import { type CategoryItem, postCategoryApis } from "@/apis/category.api";
import postApis, { type PostItem } from "@/apis/post.api";
import FilterTabs from "@/components/filter-tabs";
import ScrollReveal from "@/components/scroll-reveal";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import PATH from "@/constants/path";
import { useDebounce } from "@/hooks/use-debounce";

const stripHtml = (html: string | null) =>
  html ? html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : "";

type ArticlesFeedProps = {
  initialPosts?: PostItem[];
  initialCategories?: CategoryItem[];
};

export default function ArticlesFeed({
  initialPosts,
  initialCategories,
}: ArticlesFeedProps = {}) {
  const t = useTranslations("ArticlesPage.feed");
  const tList = useTranslations("ArticlesList");
  const locale = useLocale();
  const [activeCategory, setActiveCategory] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const debouncedSearch = useDebounce(searchQuery, 400);

  const { data: categoriesData } = useQuery({
    queryKey: ["public-post-categories", locale],
    queryFn: () =>
      postCategoryApis.list({ isActive: true, languageId: locale }),
    initialData: initialCategories
      ? {
          status: 200,
          payload: {
            data: initialCategories,
            total: initialCategories.length,
          },
        }
      : undefined,
    staleTime: 60 * 1000,
  });

  const {
    data: postsData,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["public-posts", locale, activeCategory, debouncedSearch],
    queryFn: () =>
      postApis.list({
        isPublished: true,
        languageId: locale,
        categoryId:
          activeCategory !== "all" ? Number(activeCategory) : undefined,
        search: debouncedSearch.trim() || undefined,
      }),
    initialData:
      activeCategory === "all" && !debouncedSearch.trim() && initialPosts
        ? {
            status: 200,
            payload: {
              data: initialPosts,
              total: initialPosts.length,
            },
          }
        : undefined,
    staleTime: 60 * 1000,
  });

  const categories = categoriesData?.payload?.data ?? [];
  const posts = postsData?.payload?.data ?? [];

  const tabItems = React.useMemo(
    () => [
      { value: "all", label: t("tabs.all") },
      ...categories.map((cat) => ({
        value: String(cat.id),
        label: cat.translations[0]?.name || cat.slug,
      })),
    ],
    [categories, t],
  );

  return (
    <div className="space-y-8">
      {/* Bộ lọc danh mục & tìm kiếm gọn gàng */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-2xs">
        <FilterTabs
          variant="plain"
          value={activeCategory}
          onChange={setActiveCategory}
          className="w-full md:w-auto"
          items={tabItems}
        />

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border/80 bg-background pl-10 pr-10 py-2 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {isFetching ? (
            <Loader2 className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 animate-spin text-primary" />
          ) : (
            searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )
          )}
        </div>
      </div>

      {/* Lưới bài viết thật từ API (2 cột mobile, 3 cột desktop) */}
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card py-16 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-primary" />
          <span>Đang tải bài viết...</span>
        </div>
      ) : posts.length === 0 ? (
        <Empty className="border border-border bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookOpen />
            </EmptyMedia>
            <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
            <EmptyDescription>{t("emptyDesc")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {posts.map((article, index) => {
            const tr = article.translations[0];
            const title = tr?.title || `#${article.id}`;
            const detailHref = `${PATH.ARTICLES}/${PATH.ARTICLE_DETAIL(article.slug || String(article.id))}`;
            const excerpt = stripHtml(tr?.content ?? null);
            const date = new Date(article.createdAt);
            const day = String(date.getDate()).padStart(2, "0");
            const month = String(date.getMonth() + 1).padStart(2, "0");

            return (
              <ScrollReveal
                key={article.id}
                direction="up"
                delay={(index % 3) * 80}
                duration={550}
                className="h-full"
              >
                <article className="group flex h-full flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-border/80 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg">
                  <Link
                    href={detailHref}
                    className="relative block aspect-16/10 w-full overflow-hidden bg-muted"
                  >
                    {article.thumbnail ? (
                      <Image
                        src={article.thumbnail}
                        alt={title}
                        fill
                        sizes="(max-width: 1024px) 50vw, 33vw"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageIcon className="size-8 text-muted-foreground/30" />
                      </div>
                    )}
                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col items-center justify-center rounded-md sm:rounded-lg bg-white/95 dark:bg-zinc-900/95 px-2 py-0.5 sm:px-2.5 sm:py-1 text-center shadow-sm border border-border/60 leading-tight">
                      <span className="text-xs sm:text-sm font-black text-primary">
                        {day}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-muted-foreground">
                        {tList("monthPrefix")}
                        {month}
                      </span>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-3 sm:p-5 text-center">
                    <h3 className="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                      <Link href={detailHref}>{title}</Link>
                    </h3>
                    {excerpt && (
                      <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-muted-foreground line-clamp-2 sm:line-clamp-3 leading-relaxed">
                        {excerpt}
                      </p>
                    )}
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
