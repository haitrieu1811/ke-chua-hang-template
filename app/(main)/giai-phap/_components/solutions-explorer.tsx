"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";

import { productCategoryApis } from "@/apis/category.api";
import productApis, { type ProductItem } from "@/apis/product.api";
import FilterTabs from "@/components/filter-tabs";
import ScrollReveal from "@/components/scroll-reveal";
import PATH from "@/constants/path";
import {
  industrySolutions,
  solutionSectorTabs,
  type SolutionSectorKey,
} from "@/data/solutions";

const normalize = (str: string) =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const SYSTEM_KEYWORDS: Record<string, string[]> = {
  "ke-selective-pallet": ["selective", "pallet"],
  "ke-trung-tai": ["trung tai", "medium"],
  "ke-v-lo-da-nang": ["v lo", "da nang"],
  "ke-drive-in": ["drive in", "drive-in", "kho lanh"],
  "ke-double-deep": ["double deep"],
  "ke-san-mezzanine": ["mezzanine", "san"],
  "ke-radio-shuttle": ["shuttle", "radio"],
};

export default function SolutionsExplorer() {
  const t = useTranslations("SolutionsPage.explorer");
  const locale = useLocale();
  const [activeSector, setActiveSector] =
    React.useState<SolutionSectorKey>("all");

  const { data: productsData } = useQuery({
    queryKey: ["public-products-solutions", locale],
    queryFn: () => productApis.list({ isActive: true, languageId: locale }),
    staleTime: 60 * 1000,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["public-product-categories", locale],
    queryFn: () =>
      productCategoryApis.list({ isActive: true, languageId: locale }),
    staleTime: 60 * 1000,
  });

  const products = React.useMemo(
    () => productsData?.payload?.data ?? [],
    [productsData],
  );
  const categories = React.useMemo(
    () => categoriesData?.payload?.data ?? [],
    [categoriesData],
  );

  const resolveSystemHref = React.useCallback(
    (sysSlug: string): string => {
      const keywords = SYSTEM_KEYWORDS[sysSlug] ?? [sysSlug.replace(/-/g, " ")];

      // 1. Ưu tiên khớp sản phẩm thật trong DB
      const matchedProduct: ProductItem | undefined = products.find((p) => {
        const name = normalize(p.translations[0]?.name || "");
        return keywords.some((kw) => name.includes(kw));
      });
      if (matchedProduct) {
        const name = matchedProduct.translations[0]?.name || `#${matchedProduct.id}`;
        return `${PATH.PRODUCT}/${PATH.PRODUCT_DETAIL(name, matchedProduct.id)}`;
      }

      // 2. Nếu chưa có sản phẩm khớp tên -> khớp danh mục sản phẩm thật trong DB
      const matchedCategory = categories.find((c) => {
        const name = normalize(c.translations[0]?.name || c.slug);
        return keywords.some((kw) => name.includes(kw));
      });
      if (matchedCategory) {
        return `${PATH.PRODUCT}?categoryId=${matchedCategory.id}`;
      }

      // 3. Fallback về sản phẩm đầu tiên trong DB hoặc trang danh sách sản phẩm
      if (products.length > 0) {
        const first = products[0];
        const name = first.translations[0]?.name || `#${first.id}`;
        return `${PATH.PRODUCT}/${PATH.PRODUCT_DETAIL(name, first.id)}`;
      }

      return PATH.PRODUCT;
    },
    [products, categories],
  );

  const filteredSolutions = React.useMemo(() => {
    if (activeSector === "all") return industrySolutions;
    return industrySolutions.filter((item) => item.sector === activeSector);
  }, [activeSector]);

  return (
    <section
      id="giai-phap-theo-nhu-cau"
      className="border-b border-border/80 bg-background py-10 sm:py-14 scroll-mt-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Thanh Tabs lọc theo nhu cầu */}
        <ScrollReveal direction="up" delay={100} duration={600}>
          <div className="flex justify-center">
            <FilterTabs
              value={activeSector}
              onChange={setActiveSector}
              items={solutionSectorTabs.map((tab) => ({
                value: tab.key,
                label: t(`tabs.${tab.key}`),
              }))}
            />
          </div>
        </ScrollReveal>

        {/* Danh sách bài giải pháp */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {filteredSolutions.map((sol, idx) => {
            const k = sol.sector;
            const challenges = [
              t(`items.${k}.c1`),
              t(`items.${k}.c2`),
              t(`items.${k}.c3`),
            ];
            const benefits = [
              t(`items.${k}.b1`),
              t(`items.${k}.b2`),
              t(`items.${k}.b3`),
            ];

            return (
              <ScrollReveal
                key={sol.id}
                direction="up"
                delay={(idx % 2) * 100}
                duration={650}
                className="h-full"
              >
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl">
                  <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-muted">
                    <Image
                      src={sol.image}
                      alt={t(`items.${k}.title`)}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-primary px-3 py-1 text-xs sm:text-sm font-bold text-primary-foreground shadow-xs uppercase">
                        {t(`items.${k}.sectorLabel`)}
                      </span>
                      <span className="rounded-lg bg-orange-500 px-3 py-1 text-xs sm:text-sm font-bold text-white shadow-xs">
                        {t(`items.${k}.badge`)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-black text-foreground leading-snug group-hover:text-primary transition-colors">
                        {t(`items.${k}.title`)}
                      </h3>
                      <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                        {t(`items.${k}.summary`)}
                      </p>

                      <div className="mt-5 rounded-2xl border border-orange-500/20 bg-orange-500/5 p-4">
                        <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                          <AlertCircle className="size-4 shrink-0" />
                          {t("challengesTitle")}
                        </h4>
                        <ul className="mt-2.5 space-y-2 text-sm text-muted-foreground">
                          {challenges.map((ch, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-orange-500" />
                              <span>{ch}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                        <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                          <CheckCircle2 className="size-4 shrink-0" />
                          {t("benefitsTitle")}
                        </h4>
                        <ul className="mt-2.5 space-y-2 text-sm text-foreground/90">
                          {benefits.map((b, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-border/60 pt-5">
                      <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
                        {t("recommendedTitle")}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {sol.recommendedSystems.map((sys) => (
                          <Link
                            key={sys.slug}
                            href={resolveSystemHref(sys.slug)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                          >
                            <span>{t(`systems.${sys.slug}`)}</span>
                            <ArrowRight className="size-3.5" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
