"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  ImageIcon,
  Layers,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import FilterTabs from "@/components/filter-tabs";
import { cn } from "@/lib/utils";

type HeroSlideItem = {
  id: string;
  title: string;
  image: string;
  defaultImage: string;
  visible: boolean;
};

type PageBannerItem = {
  key: string;
  pageName: string;
  route: string;
  image: string | null;
  defaultImage: string | null;
  enabled: boolean;
};

const INITIAL_HERO_SLIDES: HeroSlideItem[] = [
  {
    id: "slide-1",
    title: "Hệ thống kệ công nghiệp (Selective)",
    image: "/images/hero-banner-selective.jpg",
    defaultImage: "/images/hero-banner-selective.jpg",
    visible: true,
  },
  {
    id: "slide-2",
    title: "Kệ Trung tải",
    image: "/images/hero-banner-trung-tai.jpg",
    defaultImage: "/images/hero-banner-trung-tai.jpg",
    visible: true,
  },
  {
    id: "slide-3",
    title: "Kệ V lỗ đa năng",
    image: "/images/hero-banner-v-lo.jpg",
    defaultImage: "/images/hero-banner-v-lo.jpg",
    visible: true,
  },
];

const INITIAL_PAGE_BANNERS: PageBannerItem[] = [
  {
    key: "gioi-thieu",
    pageName: "Trang Giới thiệu",
    route: "/gioi-thieu",
    image: "/images/banner-gioi-thieu.jpg",
    defaultImage: "/images/banner-gioi-thieu.jpg",
    enabled: true,
  },
  {
    key: "giai-phap",
    pageName: "Trang Giải pháp",
    route: "/giai-phap",
    image: "/images/banner-giai-phap.jpg",
    defaultImage: "/images/banner-giai-phap.jpg",
    enabled: true,
  },
  {
    key: "san-pham",
    pageName: "Trang Sản phẩm",
    route: "/san-pham",
    image: "/images/banner-san-pham.jpg",
    defaultImage: "/images/banner-san-pham.jpg",
    enabled: true,
  },
  {
    key: "tin-tuc",
    pageName: "Trang Tin tức",
    route: "/bai-viet",
    image: "/images/banner-tin-tuc.jpg",
    defaultImage: "/images/banner-tin-tuc.jpg",
    enabled: true,
  },
  {
    key: "lien-he",
    pageName: "Trang Liên hệ",
    route: "/lien-he",
    image: null,
    defaultImage: null,
    enabled: false,
  },
];

export default function BannerManager() {
  const [activeTab, setActiveTab] = React.useState<"hero" | "pages">("hero");
  const [heroSlides, setHeroSlides] =
    React.useState<HeroSlideItem[]>(INITIAL_HERO_SLIDES);
  const [pageBanners, setPageBanners] =
    React.useState<PageBannerItem[]>(INITIAL_PAGE_BANNERS);
  const [saving, setSaving] = React.useState(false);
  const [savedNotice, setSavedNotice] = React.useState(false);

  const handleHeroFileChange = (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setHeroSlides((prev) =>
      prev.map((slide) =>
        slide.id === id ? { ...slide, image: previewUrl } : slide,
      ),
    );
    setSavedNotice(false);
    e.target.value = "";
  };

  const handleMoveHero = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= heroSlides.length) return;
    setHeroSlides((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setSavedNotice(false);
  };

  const handleAddHeroSlide = () => {
    const nextNum = heroSlides.length + 1;
    setHeroSlides((prev) => [
      ...prev,
      {
        id: `slide-${Date.now()}`,
        title: `Slide mới #${nextNum}`,
        image: "/images/hero-banner-selective.jpg",
        defaultImage: "/images/hero-banner-selective.jpg",
        visible: true,
      },
    ]);
    setSavedNotice(false);
  };

  const handleRemoveHeroSlide = (id: string) => {
    if (heroSlides.length <= 1) return;
    setHeroSlides((prev) => prev.filter((slide) => slide.id !== id));
    setSavedNotice(false);
  };

  const handlePageBannerFileChange = (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setPageBanners((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, image: previewUrl, enabled: true }
          : item,
      ),
    );
    setSavedNotice(false);
    e.target.value = "";
  };

  const handleSave = () => {
    setSaving(true);
    setSavedNotice(false);
    // Placeholder lưu cấu hình — nối API upload/lưu DB tại đây
    setTimeout(() => {
      setSaving(false);
      setSavedNotice(true);
    }, 600);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            Quản lý Banner & Hero
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cập nhật ảnh Hero Carousel trang chủ và banner đầu trang cho các trang của website.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all disabled:opacity-60 cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Đang lưu...</span>
            </>
          ) : (
            <>
              <Save className="size-4" />
              <span>Lưu thay đổi</span>
            </>
          )}
        </button>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="size-4.5 shrink-0" />
          <span>Đã lưu cấu hình banner thành công (giao diện xem trước).</span>
        </div>
      )}

      {/* Tabs chuyển giữa Hero Carousel và Banner các trang */}
      <FilterTabs
        value={activeTab}
        onChange={setActiveTab}
        items={[
          {
            value: "hero",
            label: "Hero Carousel Trang chủ",
            icon: <Layers className="size-4" />,
            count: heroSlides.length,
          },
          {
            value: "pages",
            label: "Banner các trang",
            icon: <ImageIcon className="size-4" />,
            count: pageBanners.length,
          },
        ]}
      />

      {/* TAB 1: HERO CAROUSEL */}
      {activeTab === "hero" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-5 py-3.5">
            <p className="text-sm text-muted-foreground">
              Khuyến nghị tỷ lệ ảnh{" "}
              <strong className="text-foreground">3:2</strong> (VD: 1500 × 1000 px),
              định dạng JPG/PNG/WebP.
            </p>
            <button
              type="button"
              onClick={handleAddHeroSlide}
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2 text-sm font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
            >
              <Plus className="size-4" />
              <span>Thêm slide</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {heroSlides.map((slide, index) => (
              <div
                key={slide.id}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-card shadow-xs transition-all",
                  slide.visible
                    ? "border-border/80"
                    : "border-dashed border-border opacity-70",
                )}
              >
                {/* Ảnh xem trước 3:2 */}
                <div className="relative aspect-3/2 w-full overflow-hidden bg-muted">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="h-full w-full object-contain bg-white"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="rounded-lg bg-black/70 backdrop-blur-sm px-2.5 py-1 text-xs font-bold text-white">
                      Slide #{index + 1}
                    </span>
                    {!slide.visible && (
                      <span className="rounded-lg bg-destructive px-2.5 py-1 text-xs font-bold text-white">
                        Đang ẩn
                      </span>
                    )}
                  </div>
                </div>

                {/* Điều khiển slide */}
                <div className="p-4 sm:p-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Mô tả / Alt ảnh
                    </label>
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHeroSlides((prev) =>
                          prev.map((s) =>
                            s.id === slide.id ? { ...s, title: val } : s,
                          ),
                        );
                        setSavedNotice(false);
                      }}
                      className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer">
                        <Upload className="size-3.5" />
                        <span>Thay ảnh</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleHeroFileChange(slide.id, e)}
                        />
                      </label>

                      {slide.image !== slide.defaultImage && (
                        <button
                          type="button"
                          onClick={() => {
                            setHeroSlides((prev) =>
                              prev.map((s) =>
                                s.id === slide.id
                                  ? { ...s, image: s.defaultImage }
                                  : s,
                              ),
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-background px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                          title="Khôi phục ảnh gốc"
                        >
                          <RotateCcw className="size-3.5" />
                          <span>Hoàn tác</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMoveHero(index, -1)}
                        disabled={index === 0}
                        aria-label="Di chuyển lên"
                        className="flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveHero(index, 1)}
                        disabled={index === heroSlides.length - 1}
                        aria-label="Di chuyển xuống"
                        className="flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHeroSlides((prev) =>
                            prev.map((s) =>
                              s.id === slide.id
                                ? { ...s, visible: !s.visible }
                                : s,
                            ),
                          );
                          setSavedNotice(false);
                        }}
                        aria-label={slide.visible ? "Ẩn slide" : "Hiện slide"}
                        className="flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                      >
                        {slide.visible ? (
                          <Eye className="size-3.5" />
                        ) : (
                          <EyeOff className="size-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveHeroSlide(slide.id)}
                        disabled={heroSlides.length <= 1}
                        aria-label="Xóa slide"
                        className="flex size-8 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 text-destructive hover:bg-destructive hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: BANNER CÁC TRANG CON */}
      {activeTab === "pages" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {pageBanners.map((banner) => (
            <div
              key={banner.key}
              className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs flex flex-col"
            >
              {/* Header card */}
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-bold text-sm text-foreground truncate">
                    {banner.pageName}
                  </span>
                  <Link
                    href={banner.route}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                  >
                    <span>{banner.route}</span>
                    <ExternalLink className="size-3" />
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPageBanners((prev) =>
                      prev.map((item) =>
                        item.key === banner.key
                          ? { ...item, enabled: !item.enabled }
                          : item,
                      ),
                    );
                    setSavedNotice(false);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer",
                    banner.enabled
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {banner.enabled ? (
                    <>
                      <Eye className="size-3.5" />
                      <span>Đang bật</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="size-3.5" />
                      <span>Đang tắt</span>
                    </>
                  )}
                </button>
              </div>

              {/* Preview */}
              <div className="relative aspect-3/2 w-full bg-muted flex items-center justify-center overflow-hidden">
                {banner.image ? (
                  <img
                    src={banner.image}
                    alt={banner.pageName}
                    className={cn(
                      "h-full w-full object-contain bg-white transition-opacity",
                      !banner.enabled && "opacity-40 grayscale",
                    )}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
                    <ImageIcon className="size-10 opacity-40" />
                    <p className="text-sm font-semibold">
                      Chưa có ảnh banner cho trang này
                    </p>
                    <p className="text-xs">
                      Tải ảnh tỷ lệ 3:2 để hiển thị banner trên {banner.pageName}
                    </p>
                  </div>
                )}
              </div>

              {/* Footer actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer">
                    <Upload className="size-3.5" />
                    <span>{banner.image ? "Đổi ảnh banner" : "Tải ảnh lên"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePageBannerFileChange(banner.key, e)}
                    />
                  </label>

                  {banner.image !== banner.defaultImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setPageBanners((prev) =>
                          prev.map((item) =>
                            item.key === banner.key
                              ? {
                                  ...item,
                                  image: item.defaultImage,
                                  enabled: Boolean(item.defaultImage),
                                }
                              : item,
                          ),
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-background px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                      <RotateCcw className="size-3.5" />
                      <span>Khôi phục</span>
                    </button>
                  )}
                </div>

                {banner.image && (
                  <button
                    type="button"
                    onClick={() => {
                      setPageBanners((prev) =>
                        prev.map((item) =>
                          item.key === banner.key
                            ? { ...item, image: null, enabled: false }
                            : item,
                        ),
                      );
                      setSavedNotice(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Gỡ ảnh</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
