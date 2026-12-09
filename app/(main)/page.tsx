import * as React from "react";
import { getLocale } from "next-intl/server";

import { postCategoryApis, productCategoryApis } from "@/apis/category.api";
import postApis from "@/apis/post.api";
import productApis from "@/apis/product.api";
import ArticlesSection from "@/app/(main)/_components/articles-section";
import BestSellingProducts from "@/app/(main)/_components/best-selling-products";
import HomeCarousel from "@/app/(main)/_components/hero-carousel";

async function HomeContent() {
  const locale = await getLocale();

  const [productsRes, prodCatsRes, postsRes, postCatsRes] =
    await Promise.allSettled([
      productApis.list({
        isActive: true,
        showOnHome: true,
        languageId: locale,
      }),
      productCategoryApis.list({ isActive: true, languageId: locale }),
      postApis.list({
        isPublished: true,
        showOnHome: true,
        languageId: locale,
      }),
      postCategoryApis.list({ isActive: true, languageId: locale }),
    ]);

  const initialProducts =
    productsRes.status === "fulfilled" ? productsRes.value.payload.data : [];
  const initialProdCats =
    prodCatsRes.status === "fulfilled" ? prodCatsRes.value.payload.data : [];
  const initialPosts =
    postsRes.status === "fulfilled" ? postsRes.value.payload.data : [];
  const initialPostCats =
    postCatsRes.status === "fulfilled" ? postCatsRes.value.payload.data : [];

  return (
    <>
      {/* 2. SẢN PHẨM GIÁ KỆ TẠI KIM PHÚ */}
      <BestSellingProducts
        initialProducts={initialProducts}
        initialCategories={initialProdCats}
      />

      {/* 3. BLOG - TIN TỨC */}
      <ArticlesSection
        initialPosts={initialPosts}
        initialCategories={initialPostCats}
      />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* 1. HERO CAROUSEL */}
      <HomeCarousel />

      {/* 2 & 3. SẢN PHẨM & TIN TỨC (SSR TỪ SERVER) */}
      <React.Suspense fallback={null}>
        <HomeContent />
      </React.Suspense>
    </div>
  );
}
