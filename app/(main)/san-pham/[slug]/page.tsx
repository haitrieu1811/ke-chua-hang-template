import * as React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ArrowRight,
  ChevronRight,
  ImageIcon,
  PhoneCall,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { productCategoryApis } from "@/apis/category.api";
import productApis from "@/apis/product.api";
import { getServerShopInfo } from "@/lib/shop-info.server";
import PATH from "@/constants/path";
import ProductGallery from "./_components/product-gallery";
import ShareActions from "@/components/share-actions";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

const formatPrice = (value: number | null, contactLabel: string) => {
  if (value === null || value === undefined) return contactLabel;
  return `${value.toLocaleString("vi-VN")}đ`;
};

const parseGallery = (thumbnail: string | null, imagesJson: string | null) => {
  const list: string[] = [];
  if (thumbnail) list.push(thumbnail);
  if (imagesJson) {
    try {
      const parsed = JSON.parse(imagesJson) as unknown;
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === "string" && item && !list.includes(item)) {
            list.push(item);
          }
        }
      }
    } catch {
      // Bỏ qua nếu không phải JSON hợp lệ
    }
  }
  return list;
};

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!slug?.trim()) {
    return { title: "Chi tiết sản phẩm | Kệ Kim Phú" };
  }

  try {
    const res = await productApis.getBySlug(slug);
    const prod = res.payload;
    if (!prod || !prod.isActive) {
      return { title: "Chi tiết sản phẩm | Kệ Kim Phú" };
    }
    const tr =
      prod.translations.find((t) => t.languageId === "vi") ||
      prod.translations[0];
    const title = tr?.name || "Sản phẩm";
    const plainDesc = (tr?.seoDescription || tr?.description || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
    const ogImages = prod.thumbnail
      ? [{ url: prod.thumbnail, width: 1200, height: 630, alt: title }]
      : undefined;

    return {
      title: `${title} | Kệ Kim Phú`,
      description: plainDesc || title,
      openGraph: {
        type: "website",
        siteName: "Kệ Kim Phú",
        url: `/san-pham/${prod.slug || slug}`,
        title: `${title} | Kệ Kim Phú`,
        description: plainDesc || title,
        images: ogImages,
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | Kệ Kim Phú`,
        description: plainDesc || title,
        images: prod.thumbnail ? [prod.thumbnail] : undefined,
      },
    };
  } catch {
    return { title: "Không tìm thấy sản phẩm | Kệ Kim Phú" };
  }
}

async function ProductDetailContent({ slug }: { slug: string }) {
  const [locale, t, tFilter, SHOP_INFO] = await Promise.all([
    getLocale(),
    getTranslations("ProductDetailPage"),
    getTranslations("ProductsPage.filter"),
    getServerShopInfo(),
  ]);

  if (!slug?.trim()) {
    notFound();
  }

  let product;
  try {
    const res = await productApis.getBySlug(slug);
    product = res.payload;
  } catch {
    notFound();
  }

  if (!product || !product.isActive) {
    notFound();
  }

  const tr =
    product.translations.find((item) => item.languageId === locale) ||
    product.translations.find((item) => item.languageId === "vi") ||
    product.translations[0];

  const name = tr?.name || `#${product.id}`;
  const descriptionHtml = tr?.description || "";
  const gallery = parseGallery(product.thumbnail, product.images);

  const [catsRes, relatedRes] = await Promise.allSettled([
    productCategoryApis.list({ isActive: true, languageId: locale }),
    productApis.list({ isActive: true, languageId: locale }),
  ]);

  const categories =
    catsRes.status === "fulfilled" ? catsRes.value.payload.data : [];
  const matchedCategory = product.categoryId
    ? categories.find((c) => c.id === product.categoryId)
    : undefined;
  const categoryName = matchedCategory?.translations[0]?.name || "";
  const rackStyleKey = [
    product.slug,
    matchedCategory?.slug,
    ...product.translations.map((tItem) => tItem.name),
  ]
    .filter(Boolean)
    .join(" ");

  const relatedProducts = (
    relatedRes.status === "fulfilled" ? relatedRes.value.payload.data : []
  )
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const contactLabel = tFilter("contactPrice");

  return (
    <div className="bg-background min-h-screen">
      {/* 1. Breadcrumb */}
      <div className="border-b border-border/80 bg-muted/30 py-3.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              {t("breadcrumb.home")}
            </Link>
            <ChevronRight className="size-4 opacity-50" />
            <Link
              href={PATH.PRODUCT}
              className="hover:text-primary transition-colors"
            >
              {t("breadcrumb.products")}
            </Link>
            <ChevronRight className="size-4 opacity-50" />
            <span className="font-semibold text-foreground line-clamp-1">
              {name}
            </span>
          </nav>
        </div>
      </div>

      {/* 2. Thông tin chính sản phẩm */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Gallery ảnh */}
            <div className="lg:col-span-6">
              <ProductGallery
                images={gallery}
                productName={name}
                tag={categoryName || "Kệ Kim Phú"}
                rackStyleKey={rackStyleKey}
              />
            </div>

            {/* Thông tin & CTA */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                {categoryName && (
                  <span className="inline-block rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                    {categoryName}
                  </span>
                )}
                <h1 className="mt-3 text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                  {name}
                </h1>
              </div>

              {/* Giá */}
              <div className="rounded-2xl border border-border/80 bg-muted/30 p-5">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-black text-primary">
                    {formatPrice(product.basePrice, contactLabel)}
                  </span>
                  {product.virtualPrice !== null && (
                    <span className="text-base text-muted-foreground line-through">
                      {formatPrice(product.virtualPrice, contactLabel)}
                    </span>
                  )}
                </div>
              </div>

              {/* Cam kết ngắn */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-card p-3.5 text-sm font-semibold text-foreground">
                  <ShieldCheck className="size-5 text-orange-500 shrink-0" />
                  <span>{t("specs.warrantyValue")}</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-card p-3.5 text-sm font-semibold text-foreground">
                  <Truck className="size-5 text-primary shrink-0" />
                  <span>{t("commitments.c3")}</span>
                </div>
              </div>

              {/* Nút liên hệ */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`tel:${SHOP_INFO.HOTLINE.NUMBER}`}
                  className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-md hover:bg-primary/90 transition-all uppercase"
                >
                  <PhoneCall className="size-4" />
                  <span>Hotline: {SHOP_INFO.HOTLINE.TEXT}</span>
                </a>
                <Link
                  href={PATH.CONTACT}
                  className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-6 py-3.5 text-sm font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-all uppercase"
                >
                  <span>{t("cta.quoteBtn")}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>

              {/* Sao chép liên kết & Chia sẻ Facebook */}
              <ShareActions title={name} />
            </div>
          </div>

          {/* 3. Mô tả chi tiết (Rich Text HTML) */}
          {descriptionHtml && (
            <div className="mt-12 rounded-3xl border border-border/80 bg-card p-6 sm:p-10 shadow-xs">
              <h2 className="text-xl sm:text-2xl font-black text-foreground uppercase border-b border-border/60 pb-4 mb-6">
                {t("sections.detailTitle", { name })}
              </h2>
              <div
                className="text-sm sm:text-base text-foreground leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mt-4 [&_h3]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-4 [&_blockquote]:italic [&_img]:rounded-2xl [&_img]:max-w-full [&_img]:h-auto [&_img]:my-5 [&_a]:text-primary [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_table]:my-5 [&_table]:border [&_table]:border-zinc-400 dark:[&_table]:border-zinc-600 [&_th]:border [&_th]:border-zinc-400 dark:[&_th]:border-zinc-600 [&_th]:bg-muted [&_th]:px-3.5 [&_th]:py-2.5 [&_th]:text-left [&_th]:font-bold [&_td]:border [&_td]:border-zinc-400 dark:[&_td]:border-zinc-600 [&_td]:px-3.5 [&_td]:py-2.5"
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
              />
            </div>
          )}

          {/* 4. Sản phẩm liên quan */}
          {relatedProducts.length > 0 && (
            <div className="mt-14">
              <h2 className="text-xl sm:text-2xl font-black text-foreground uppercase mb-6">
                {t("sections.relatedTitle")}
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {relatedProducts.map((rel) => {
                  const rName = rel.translations[0]?.name || `#${rel.id}`;
                  const rHref = `${PATH.PRODUCT}/${PATH.PRODUCT_DETAIL(rel.slug || String(rel.id))}`;
                  return (
                    <article
                      key={rel.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
                    >
                      <Link
                        href={rHref}
                        className="relative block aspect-4/3 w-full overflow-hidden bg-muted"
                      >
                        {rel.thumbnail ? (
                          <Image
                            src={rel.thumbnail}
                            alt={rName}
                            fill
                            sizes="(max-width: 1024px) 50vw, 25vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ImageIcon className="size-8 text-muted-foreground/30" />
                          </div>
                        )}
                      </Link>
                      <div className="p-4">
                        <h3 className="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                          <Link href={rHref}>{rName}</Link>
                        </h3>
                        <p className="mt-2 text-sm font-black text-primary">
                          {formatPrice(rel.basePrice, contactLabel)}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  return (
    <React.Suspense fallback={null}>
      <ProductDetailContent slug={slug} />
    </React.Suspense>
  );
}
