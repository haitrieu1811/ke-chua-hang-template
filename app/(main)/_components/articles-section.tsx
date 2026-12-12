"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  FileText,
  ImageIcon,
  Loader2,
  User,
} from "lucide-react";

import { type CategoryItem, postCategoryApis } from "@/apis/category.api";
import postApis, { type PostItem } from "@/apis/post.api";
import ScrollReveal from "@/components/scroll-reveal";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import PATH from "@/constants/path";

const stripHtml = (html: string | null) =>
  html ? html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : "";

const formatDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("vi-VN");
};

type ArticlesSectionProps = {
  initialPosts?: PostItem[];
  initialCategories?: CategoryItem[];
};

export default function ArticlesSection({
  initialPosts,
  initialCategories,
}: ArticlesSectionProps = {}) {
  const t = useTranslations("HomeArticles");
  const locale = useLocale();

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

  const { data: postsData, isLoading } = useQuery({
    queryKey: ["public-home-posts", locale],
    queryFn: () =>
      postApis.list({
        isPublished: true,
        showOnHome: true,
        languageId: locale,
      }),
    initialData: initialPosts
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

  const categoryMap = React.useMemo(
    () =>
      new Map(
        categories.map((c) => [c.id, c.translations[0]?.name || c.slug]),
      ),
    [categories],
  );

  return (
    <section className="relative bg-background py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <ScrollReveal direction="up" duration={700}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-black tracking-tight text-foreground sm:text-4xl uppercase">
                {t("title")}
              </h2>
            </div>

            <div className="shrink-0">
              <Link
                href="/bai-viet"
                className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-primary hover:text-orange-500 transition-colors"
              >
                <span>{t("viewAll")}</span>
                <ArrowRight className="size-4.5" />
              </Link>
            </div>
          </div>
        </ScrollReveal>

        {/* Lưới bài viết thật từ API */}
        {isLoading ? (
          <div className="mt-10 flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            <span>{t("loading")}</span>
          </div>
        ) : posts.length === 0 ? (
          <Empty className="mt-10 border border-border bg-card py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileText />
              </EmptyMedia>
              <EmptyTitle>{t("empty")}</EmptyTitle>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {posts.map((item, index) => {
              const tr = item.translations[0];
              const title = tr?.title || `#${item.id}`;
              const detailHref = `${PATH.ARTICLES}/${PATH.ARTICLE_DETAIL(item.slug || String(item.id))}`;
              const excerpt = stripHtml(tr?.content ?? null);
              const catName = item.categoryId
                ? categoryMap.get(item.categoryId)
                : null;

              return (
                <ScrollReveal
                  key={item.id}
                  direction="up"
                  delay={(index % 4) * 90}
                  duration={650}
                  className="h-full"
                >
                  <article className="group flex h-full flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border border-border/80 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-xl">
                    <Link
                      href={detailHref}
                      className="relative block aspect-16/10 w-full overflow-hidden bg-muted"
                    >
                      {item.thumbnail ? (
                        <Image
                          src={item.thumbnail}
                          alt={title}
                          fill
                          sizes="(max-width: 1024px) 50vw, 25vw"
                          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="size-8 text-muted-foreground/30" />
                        </div>
                      )}
                      {catName && (
                        <div className="absolute top-2 left-2 sm:top-3 sm:left-3">
                          <span className="rounded-md bg-primary/90 backdrop-blur-md px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-semibold text-white shadow-xs">
                            {catName}
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="size-3.5 text-orange-500" />
                          <span>{formatDate(item.createdAt)}</span>
                        </div>

                        <h3 className="mt-2 sm:mt-3 text-sm sm:text-base font-bold text-foreground transition-colors group-hover:text-primary line-clamp-2 leading-snug">
                          <Link href={detailHref}>{title}</Link>
                        </h3>

                        {excerpt && (
                          <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-muted-foreground line-clamp-2 sm:line-clamp-3 leading-relaxed">
                            {excerpt}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 sm:mt-5 border-t border-border/60 pt-2.5 sm:pt-4 flex items-center justify-between gap-1">
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                          <User className="size-3.5 text-primary" />
                          {t("author")}
                        </span>

                        <Link
                          href={detailHref}
                          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-primary group-hover:text-orange-500 transition-colors"
                        >
                          <span>{t("readMore")}</span>
                          <ArrowUpRight className="size-3.5 sm:size-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
