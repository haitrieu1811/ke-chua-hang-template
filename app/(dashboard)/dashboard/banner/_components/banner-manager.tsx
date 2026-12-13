"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  ImageIcon,
  Layers,
  Loader2,
  Moon,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import bannerApis, { type BannerItem } from "@/apis/banner.api";
import mediaApis from "@/apis/media.api";
import FilterTabs from "@/components/filter-tabs";
import { toast } from "@/components/ui/toast";
import { HttpError } from "@/lib/http";
import { cn } from "@/lib/utils";

type HeroSlideItem = {
  id: string;
  dbId?: number;
  title: string;
  image: string | null;
  defaultImage: string | null;
  pendingFile?: File | null;
  darkImage: string | null;
  defaultDarkImage: string | null;
  pendingDarkFile?: File | null;
  visible: boolean;
};

type PageBannerState = {
  key: string;
  dbId?: number;
  pageName: string;
  route: string;
  image: string | null;
  defaultImage: string | null;
  pendingFile?: File | null;
  darkImage: string | null;
  defaultDarkImage: string | null;
  pendingDarkFile?: File | null;
  enabled: boolean;
};

const PAGE_SLOTS: ReadonlyArray<{ key: string; pageName: string; route: string }> = [
  { key: "gioi-thieu", pageName: "Trang Giới thiệu", route: "/gioi-thieu" },
  { key: "giai-phap", pageName: "Trang Giải pháp", route: "/giai-phap" },
  { key: "san-pham", pageName: "Trang Sản phẩm", route: "/san-pham" },
  { key: "tin-tuc", pageName: "Trang Tin tức", route: "/bai-viet" },
  { key: "lien-he", pageName: "Trang Liên hệ", route: "/lien-he" },
];

const EMPTY_PAGE_BANNERS: PageBannerState[] = PAGE_SLOTS.map((slot) => ({
  ...slot,
  image: null,
  defaultImage: null,
  darkImage: null,
  defaultDarkImage: null,
  enabled: false,
}));

export default function BannerManager() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState<"hero" | "pages">("hero");
  const [heroSlides, setHeroSlides] = React.useState<HeroSlideItem[]>([]);
  const [deletedHeroDbIds, setDeletedHeroDbIds] = React.useState<number[]>([]);
  const [pageBanners, setPageBanners] =
    React.useState<PageBannerState[]>(EMPTY_PAGE_BANNERS);
  const [uploadingKey, setUploadingKey] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const { data: bannersData, isLoading } = useQuery({
    queryKey: ["banners"],
    queryFn: () => bannerApis.list(),
  });

  const [syncedBannersData, setSyncedBannersData] = React.useState<
    typeof bannersData | undefined
  >(undefined);

  // Đồng bộ dữ liệu thật từ DB vào state khi tải xong (không dùng setState trong useEffect)
  if (bannersData && bannersData !== syncedBannersData) {
    setSyncedBannersData(bannersData);
    const items: BannerItem[] = bannersData.payload?.data ?? [];

    const serverHeroes = items
      .filter((b) => b.type === "HERO")
      .sort((a, b) => a.sortOrder - b.sortOrder);

    setHeroSlides(
      serverHeroes.map((b) => ({
        id: `db-${b.id}`,
        dbId: b.id,
        title: b.title ?? "",
        image: b.imageUrl,
        defaultImage: b.imageUrl,
        darkImage: b.darkImageUrl ?? null,
        defaultDarkImage: b.darkImageUrl ?? null,
        visible: b.isActive,
      })),
    );
    setDeletedHeroDbIds([]);

    const serverPagesByKey = new Map(
      items
        .filter((b) => b.type === "PAGE" && b.pageKey)
        .map((b) => [b.pageKey as string, b]),
    );

    setPageBanners(
      PAGE_SLOTS.map((slot) => {
        const found = serverPagesByKey.get(slot.key);
        if (!found) {
          return {
            ...slot,
            image: null,
            defaultImage: null,
            darkImage: null,
            defaultDarkImage: null,
            enabled: false,
          };
        }
        return {
          ...slot,
          dbId: found.id,
          image: found.imageUrl,
          defaultImage: found.imageUrl,
          darkImage: found.darkImageUrl ?? null,
          defaultDarkImage: found.darkImageUrl ?? null,
          enabled: found.isActive,
        };
      }),
    );
  }

  const handleHeroFileChange = (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setHeroSlides((prev) =>
      prev.map((slide) =>
        slide.id === id
          ? { ...slide, image: previewUrl, pendingFile: file }
          : slide,
      ),
    );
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
  };

  const handleHeroDarkFileChange = (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setHeroSlides((prev) =>
      prev.map((slide) =>
        slide.id === id
          ? { ...slide, darkImage: previewUrl, pendingDarkFile: file }
          : slide,
      ),
    );
  };

  const handleAddHeroSlide = () => {
    const nextNum = heroSlides.length + 1;
    setHeroSlides((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        title: `Slide #${nextNum}`,
        image: null,
        defaultImage: null,
        darkImage: null,
        defaultDarkImage: null,
        visible: true,
      },
    ]);
  };

  const handleRemoveHeroSlide = (slide: HeroSlideItem) => {
    if (slide.dbId) {
      setDeletedHeroDbIds((prev) => [...prev, slide.dbId as number]);
    }
    setHeroSlides((prev) => prev.filter((item) => item.id !== slide.id));
  };

  const handlePageBannerFileChange = (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setPageBanners((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, image: previewUrl, pendingFile: file, enabled: true }
          : item,
      ),
    );
  };

  const handlePageBannerDarkFileChange = (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setPageBanners((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, darkImage: previewUrl, pendingDarkFile: file }
          : item,
      ),
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // 1. Xóa các slide HERO đã bị gỡ
      await Promise.all(
        deletedHeroDbIds.map((id) => bannerApis.delete(id)),
      );

      // 2. Upload ảnh mới (nếu có) và lưu danh sách HERO slides
      await Promise.all(
        heroSlides
          .filter((slide) => Boolean(slide.image || slide.pendingFile))
          .map(async (slide, index) => {
            let finalUrl = slide.image;
            if (slide.pendingFile) {
              const uploaded = await mediaApis.uploadImage(slide.pendingFile);
              finalUrl = uploaded.payload.url;
            }
            if (!finalUrl) return;

            let finalDarkUrl = slide.darkImage;
            if (slide.pendingDarkFile) {
              const uploadedDark = await mediaApis.uploadImage(slide.pendingDarkFile);
              finalDarkUrl = uploadedDark.payload.url;
            }

            const payload = {
              type: "HERO" as const,
              pageKey: null,
              title: slide.title || null,
              imageUrl: finalUrl,
              darkImageUrl: finalDarkUrl || null,
              isActive: slide.visible,
              sortOrder: index,
            };
            return slide.dbId
              ? bannerApis.update(slide.dbId, payload)
              : bannerApis.create(payload);
          }),
      );

      // 3. Upload ảnh mới (nếu có) và lưu banner từng trang con
      await Promise.all(
        pageBanners.map(async (banner, index) => {
          if (!banner.image && !banner.pendingFile) {
            return banner.dbId ? bannerApis.delete(banner.dbId) : Promise.resolve();
          }
          let finalUrl = banner.image;
          if (banner.pendingFile) {
            const uploaded = await mediaApis.uploadImage(banner.pendingFile);
            finalUrl = uploaded.payload.url;
          }
          if (!finalUrl) return;

          let finalDarkUrl = banner.darkImage;
          if (banner.pendingDarkFile) {
            const uploadedDark = await mediaApis.uploadImage(banner.pendingDarkFile);
            finalDarkUrl = uploadedDark.payload.url;
          }

          const payload = {
            type: "PAGE" as const,
            pageKey: banner.key,
            title: banner.pageName,
            imageUrl: finalUrl,
            darkImageUrl: finalDarkUrl || null,
            isActive: banner.enabled,
            sortOrder: index,
          };
          return banner.dbId
            ? bannerApis.update(banner.dbId, payload)
            : bannerApis.create(payload);
        }),
      );

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["banners"] }),
        queryClient.invalidateQueries({ queryKey: ["hero-banners"] }),
        queryClient.invalidateQueries({ queryKey: ["page-banner"] }),
      ]);

      toast.add({
        title: "Lưu cấu hình banner thành công",
        description: "Ảnh mới đã được cập nhật lên website.",
        type: "success",
      });
    } catch {
      toast.add({
        title: "Lưu cấu hình thất bại",
        description: "Không thể kết nối máy chủ hoặc dữ liệu không hợp lệ.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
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
          disabled={saving || isLoading}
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

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card py-16 text-sm text-muted-foreground">
              <Loader2 className="size-5 animate-spin text-primary" />
              <span>Đang tải danh sách banner từ máy chủ...</span>
            </div>
          ) : heroSlides.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card py-16 text-center">
              <Layers className="size-10 text-muted-foreground/40" />
              <div>
                <p className="text-sm font-bold text-foreground">
                  Chưa có slide Hero Carousel nào trong cơ sở dữ liệu
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Nhấn &quot;Thêm slide&quot; để tải ảnh mới và lưu vào hệ thống.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddHeroSlide}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <Plus className="size-4" />
                <span>Thêm slide đầu tiên</span>
              </button>
            </div>
          ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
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
                <div className="relative aspect-3/2 w-full overflow-hidden bg-muted flex items-center justify-center">
                  {slide.image ? (
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      fill
                      unoptimized={slide.image.startsWith("blob:")}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-contain bg-white"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
                      <ImageIcon className="size-10 opacity-40" />
                      <p className="text-sm font-semibold">Chưa có ảnh cho slide này</p>
                      <p className="text-xs">Nhấn &quot;Tải ảnh lên&quot; bên dưới để chọn ảnh</p>
                    </div>
                  )}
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
                      }}
                      className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer">
                        {uploadingKey === slide.id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Upload className="size-3.5" />
                        )}
                        <span>
                          {uploadingKey === slide.id ? "Đang tải..." : "Thay ảnh Light"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingKey === slide.id}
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
                        onClick={() => handleRemoveHeroSlide(slide)}
                        aria-label="Xóa slide"
                        className="flex size-8 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 text-destructive hover:bg-destructive hover:text-white transition-colors cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Phiên bản Dark Mode (tải thủ công) */}
                  <div className="rounded-xl border border-border/70 bg-muted/30 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                        <Moon className="size-3.5 text-indigo-500" />
                        <span>Banner Dark Mode (tùy chọn)</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <label className="inline-flex items-center gap-1 rounded-lg border border-border/80 bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer">
                          <Upload className="size-3.5" />
                          <span>{slide.darkImage ? "Đổi ảnh Dark" : "Tải ảnh Dark"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleHeroDarkFileChange(slide.id, e)}
                          />
                        </label>

                        {slide.darkImage && (
                          <button
                            type="button"
                            onClick={() =>
                              setHeroSlides((prev) =>
                                prev.map((s) =>
                                  s.id === slide.id
                                    ? { ...s, darkImage: null, pendingDarkFile: null }
                                    : s,
                                ),
                              )
                            }
                            className="inline-flex items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 px-2 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive hover:text-white transition-colors cursor-pointer"
                            title="Xóa bản Dark Mode"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {slide.darkImage ? (
                      <div className="relative aspect-3/2 w-full overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950">
                        <Image
                          src={slide.darkImage}
                          alt={`${slide.title || "Hero"} (Dark Mode)`}
                          fill
                          unoptimized
                          className="object-contain"
                        />
                        <span className="absolute top-2 left-2 rounded-md bg-zinc-900/85 px-2 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-400/30">
                          Dark Mode
                        </span>
                      </div>
                    ) : (
                      <p className="text-[11px] text-muted-foreground">
                        Chưa có ảnh Dark Mode. Tải ảnh riêng nếu muốn hiển thị khác khi người dùng bật giao diện tối.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      )}

      {/* TAB 2: BANNER CÁC TRANG CON */}
      {activeTab === "pages" && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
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
                  <Image
                    src={banner.image}
                    alt={banner.pageName}
                    fill
                    unoptimized={banner.image.startsWith("blob:")}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className={cn(
                      "object-contain bg-white transition-opacity",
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

              {/* Nút thao tác ảnh Light Mode đặt ngay dưới ảnh Light Mode */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-5 py-3">
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer">
                    {uploadingKey === banner.key ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    <span>
                      {uploadingKey === banner.key
                        ? "Đang tải..."
                        : banner.image
                          ? "Đổi ảnh Light"
                          : "Tải ảnh Light"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingKey === banner.key}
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
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Gỡ ảnh</span>
                  </button>
                )}
              </div>

              {/* Banner Dark Mode cho trang con */}
              <div className="border-t border-border/60 bg-muted/20 px-5 py-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                    <Moon className="size-3.5 text-indigo-500" />
                    <span>Ảnh Dark Mode (tùy chọn)</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <label className="inline-flex items-center gap-1 rounded-lg border border-border/80 bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer">
                      <Upload className="size-3" />
                      <span>{banner.darkImage ? "Đổi ảnh Dark" : "Tải ảnh Dark"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePageBannerDarkFileChange(banner.key, e)}
                      />
                    </label>
                    {banner.darkImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setPageBanners((prev) =>
                            prev.map((item) =>
                              item.key === banner.key
                                ? { ...item, darkImage: null, pendingDarkFile: null }
                                : item,
                            ),
                          )
                        }
                        className="inline-flex items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 p-1 text-destructive hover:bg-destructive hover:text-white transition-colors cursor-pointer"
                        title="Xóa ảnh Dark Mode"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {banner.darkImage && (
                  <div className="relative aspect-3/2 w-full overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950">
                    <Image
                      src={banner.darkImage}
                      alt={`${banner.pageName} (Dark Mode)`}
                      fill
                      unoptimized
                      className="object-contain"
                    />
                    <span className="absolute top-2 left-2 rounded bg-zinc-900/85 px-2 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-400/30">
                      Dark Mode
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
