"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import {
  Check,
  ImageIcon,
  Layers,
  Loader2,
  Package,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { type CategoryItem, productCategoryApis } from "@/apis/category.api";
import productApis, { type ProductItem } from "@/apis/product.api";
import ScrollReveal from "@/components/scroll-reveal";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import PATH from "@/constants/path";
import { useDebounce } from "@/hooks/use-debounce";

const stripHtml = (html: string | null) =>
  html ? html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : "";

const formatPrice = (value: number | null) => {
  if (value === null || value === undefined) return "Liên hệ";
  return `${value.toLocaleString("vi-VN")}đ`;
};

type ProductListClientProps = {
  initialProducts?: ProductItem[];
  initialCategories?: CategoryItem[];
};

export default function ProductListClient({
  initialProducts,
  initialCategories,
}: ProductListClientProps = {}) {
  const t = useTranslations("ProductsPage.filter");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const urlCategoryId = searchParams.get("categoryId") || "all";

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const [searchQuery, setSearchQuery] = React.useState("");
  const debouncedSearch = useDebounce(searchQuery, 400);
  const [prevUrlCategory, setPrevUrlCategory] = React.useState(urlCategoryId);
  const [selectedCategory, setSelectedCategory] =
    React.useState<string>(urlCategoryId);

  if (prevUrlCategory !== urlCategoryId) {
    setPrevUrlCategory(urlCategoryId);
    setSelectedCategory(urlCategoryId);
  }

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

  const {
    data: productsData,
    isPending,
    isFetching,
  } = useQuery({
    queryKey: ["public-products", locale, selectedCategory, debouncedSearch],
    queryFn: () =>
      productApis.list({
        isActive: true,
        languageId: locale,
        categoryId:
          selectedCategory !== "all" ? Number(selectedCategory) : undefined,
        search: debouncedSearch.trim() || undefined,
      }),
    initialData:
      selectedCategory === "all" && !debouncedSearch.trim() && initialProducts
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

  const isFiltered = searchQuery.trim() !== "" || selectedCategory !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* CỘT BÊN TRÁI: TÌM KIẾM & DANH MỤC SẢN PHẨM */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <div className="sticky top-24 space-y-6">
          <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-border/60 pb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="size-5 text-orange-500" />
                <h3 className="text-base font-bold text-foreground">
                  {t("title")}
                </h3>
              </div>

              {isFiltered && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  <span>{t("reset")}</span>
                </button>
              )}
            </div>

            {/* Ô tìm kiếm */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                {t("searchLabel")}
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="w-full rounded-xl border border-border/80 bg-background pl-10 pr-10 py-2.5 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mounted && isFetching ? (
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

            {/* Danh mục sản phẩm từ DB */}
            <div>
              <span className="block text-sm font-semibold text-foreground mb-2.5">
                {t("groupLabel")}
              </span>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                    selectedCategory === "all"
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Layers className="size-4 shrink-0" />
                    <span>{t("categories.all")}</span>
                  </span>
                  {selectedCategory === "all" && <Check className="size-4" />}
                </button>

                {categories.map((cat) => {
                  const key = String(cat.id);
                  const active = selectedCategory === key;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(key)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <span className="truncate">
                        {cat.translations[0]?.name || cat.slug}
                      </span>
                      {active && <Check className="size-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* CỘT BÊN PHẢI: DANH SÁCH SẢN PHẨM TỪ API */}
      <div className="lg:col-span-8 xl:col-span-9">
        {isPending ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card py-20 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            <span>{t("loading")}</span>
          </div>
        ) : products.length === 0 ? (
          <Empty className="border border-border bg-card py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Package />
              </EmptyMedia>
              <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
            </EmptyHeader>
            {isFiltered && (
              <EmptyContent>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 cursor-pointer"
                >
                  {t("reset")}
                </button>
              </EmptyContent>
            )}
          </Empty>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
            {products.map((prod, idx) => {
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
                  delay={(idx % 3) * 80}
                  duration={550}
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

                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                      <div>
                        {catName && (
                          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-primary">
                            {catName}
                          </span>
                        )}
                        <h3 className="mt-1 text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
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
      </div>
    </div>
  );
}
