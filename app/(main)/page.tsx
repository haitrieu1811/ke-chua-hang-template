import ArticlesSection from "@/app/(main)/_components/articles-section";
import BestSellingProducts from "@/app/(main)/_components/best-selling-products";
import HomeCarousel from "@/app/(main)/_components/hero-carousel";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* 1. HERO CAROUSEL */}
      <HomeCarousel />

      {/* 2. SẢN PHẨM GIÁ KỆ TẠI KIM PHÚ */}
      <BestSellingProducts />

      {/* 3. BLOG - TIN TỨC */}
      <ArticlesSection />
    </div>
  );
}
