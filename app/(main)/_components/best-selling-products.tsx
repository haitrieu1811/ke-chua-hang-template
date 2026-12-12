"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ImageIcon, Loader2, Package, TrendingUp } from "lucide-react";

import { type CategoryItem, productCategoryApis } from "@/apis/category.api";
import productApis, { type ProductItem } from "@/apis/product.api";
import FilterTabs from "@/components/filter-tabs";
import ScrollReveal from "@/components/scroll-reveal";
import PATH from "@/constants/path";

const stripHtml = (html: string | null) =>
  html ? html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : "";

const formatPrice = (value: number | null) => {
  if (value === null || value === undefined) return "Liên hệ";
  return `${value.toLocaleString("vi-VN")}đ`;
};

type BestSellingProductsProps = {
  initialProducts?: ProductItem[];
  initialCategories?: CategoryItem[];
};

export default function BestSellingProducts({
  initialProducts,
  initialCategories,
}: BestSellingProductsProps = {}) {
  const t = useTranslations("HomeProducts");
  const locale = useLocale();
  const [activeCategory, setActiveCategory] = React.useState<string>("all");

  const { data: categoriesData } = useQuery({
    queryKey: ["public-product-categories", locale],
    queryFn: () =>
      productCategoryApis.list({ isActive: true, languageId: locale }),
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

  const { data: productsData, isLoading } = useQuery({
    queryKey: ["public-home-products", locale, activeCategory],
    queryFn: () =>
      productApis.list({
        isActive: true,
        showOnHome: true,
        languageId: locale,
        categoryId:
          activeCategory !== "all" ? Number(activeCategory) : undefined,
      }),
    initialData:
      activeCategory === "all" && initialProducts
        ? {
            status: 200,
            payload: {
              data: initialProducts,
              total: initialProducts.length,
            },
          }
        : undefined,
    staleTime: 60 * 1000,
  });

  const categories = categoriesData?.payload?.data ?? [];
  const products = productsData?.payload?.data ?? [];

  const categoryMap = React.useMemo(
    () =>
      new Map(
        categories.map((c) => [c.id, c.translations[0]?.name || c.slug]),
      ),
    [categories],
  );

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
    <section className="relative border-b border-border/80 bg-muted/20 py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <ScrollReveal direction="up" duration={700}>
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary tracking-wider uppercase">
              <TrendingUp className="size-4 text-orange-500" />
              {t("badge")}
            </div>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-foreground sm:text-4xl uppercase">
              {t("title")}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
              {t("desc")}
            </p>
          </div>
        </ScrollReveal>

        {/* Tabs Lọc Sản Phẩm từ DB */}
        {tabItems.length > 1 && (
          <ScrollReveal direction="up" delay={120} duration={600}>
            <div className="mt-8 flex justify-center">
              <FilterTabs
                value={activeCategory}
                onChange={setActiveCategory}
                items={tabItems}
              />
            </div>
          </ScrollReveal>
        )}

        {/* Lưới sản phẩm thật từ API */}
        {isLoading ? (
          <div className="mt-10 flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            <span>{t("loading")}</span>
          </div>
        ) : products.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card py-14 text-center">
            <Package className="size-10 text-muted-foreground/40" />
            <p className="text-sm font-semibold text-muted-foreground">
              {t("empty")}
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {products.map((prod, index) => {
              const tr = prod.translations[0];
              const name = tr?.name || `#${prod.id}`;
              const detailHref = `${PATH.PRODUCT}/${PATH.PRODUCT_DETAIL(prod.slug || String(prod.id))}`;
              const desc = stripHtml(tr?.description ?? null);
              const catName = prod.categoryId
                ? categoryMap.get(prod.categoryId)
                : null;

              return (
                <ScrollReveal
                  key={prod.id}
                  direction="up"
                  delay={(index % 3) * 90}
                  duration={650}
                  className="h-full"
                >
                  <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-xl">
                    <Link
                      href={detailHref}
                      className="relative block aspect-4/3 w-full overflow-hidden bg-muted"
                    >
                      {prod.thumbnail ? (
                        <Image
                          src={prod.thumbnail}
                          alt={name}
                          fill
                          sizes="(max-width: 1024px) 50vw, 33vw"
                          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="size-10 text-muted-foreground/30" />
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-5">
                      <div>
                        {catName && (
                          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-primary">
                            {catName}
                          </span>
                        )}
                        <h3 className="mt-1 text-sm sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                          <Link href={detailHref}>{name}</Link>
                        </h3>
                        {desc && (
                          <p className="mt-2 text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                            {desc}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 border-t border-border/60 pt-3 flex items-baseline gap-2">
                        <span className="text-sm sm:text-lg font-black text-primary">
                          {prod.basePrice !== null
                            ? formatPrice(prod.basePrice)
                            : t("contactPrice")}
                        </span>
                        {prod.virtualPrice !== null && (
                          <span className="text-xs text-muted-foreground line-through">
                            {formatPrice(prod.virtualPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}

        {/* Nút xem thêm sản phẩm */}
        <ScrollReveal direction="up" delay={200} duration={700}>
          <div className="mt-12 text-center">
            <Link
              href="/san-pham"
              className="inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-card hover:bg-primary/10 px-8 py-3 text-sm sm:text-base font-bold text-primary shadow-xs transition-all hover:scale-105 cursor-pointer uppercase"
            >
              <span>{t("viewMore")}</span>
              <ArrowRight className="size-4.5" />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
