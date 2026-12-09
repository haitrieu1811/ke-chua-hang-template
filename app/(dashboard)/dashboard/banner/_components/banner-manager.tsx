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
  visible: boolean;
};

type PageBannerState = {
  key: string;
  dbId?: number;
  pageName: string;
  route: string;
  image: string | null;
  defaultImage: string | null;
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
            enabled: false,
          };
        }
        return {
          ...slot,
          dbId: found.id,
          image: found.imageUrl,
          defaultImage: found.imageUrl,
          enabled: found.isActive,
        };
      }),
    );
  }

  const handleHeroFileChange = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingKey(id);
    try {
      const res = await mediaApis.uploadImage(file);
      const uploadedUrl = res.payload.url;
      setHeroSlides((prev) =>
        prev.map((slide) =>
          slide.id === id ? { ...slide, image: uploadedUrl } : slide,
        ),
      );
      toast.add({
        title: "Tải ảnh thành công",
        description: "Nhấn Lưu thay đổi để áp dụng lên website.",
        type: "success",
      });
    } catch (error) {
      const msg =
        error instanceof HttpError
          ? error.status === 413
            ? "File quá lớn so với giới hạn của máy chủ proxy (413). Hãy tăng client_max_body_size trên Nginx."
            : typeof error.payload?.message === "string"
              ? error.payload.message
              : `Lỗi máy chủ (HTTP ${error.status})`
          : "Không thể tải ảnh lên (kiểm tra kết nối hoặc giới hạn dung lượng trên máy chủ).";
      toast.add({
        title: "Tải ảnh thất bại",
        description: msg,
        type: "error",
      });
    } finally {
      setUploadingKey(null);
    }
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

  const handleAddHeroSlide = () => {
    const nextNum = heroSlides.length + 1;
    setHeroSlides((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        title: `Slide #${nextNum}`,
        image: null,
        defaultImage: null,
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

  const handlePageBannerFileChange = async (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingKey(key);
    try {
      const res = await mediaApis.uploadImage(file);
      const uploadedUrl = res.payload.url;
      setPageBanners((prev) =>
        prev.map((item) =>
          item.key === key
            ? { ...item, image: uploadedUrl, enabled: true }
            : item,
        ),
      );
      toast.add({
        title: "Tải ảnh banner thành công",
        description: "Nhấn Lưu thay đổi để cập nhật lên trang.",
        type: "success",
      });
    } catch (error) {
      const msg =
        error instanceof HttpError
          ? error.status === 413
            ? "File quá lớn so với giới hạn của máy chủ proxy (413). Hãy tăng client_max_body_size trên Nginx."
            : typeof error.payload?.message === "string"
              ? error.payload.message
              : `Lỗi máy chủ (HTTP ${error.status})`
          : "Không thể tải ảnh lên (kiểm tra kết nối hoặc giới hạn dung lượng trên máy chủ).";
      toast.add({
        title: "Tải ảnh thất bại",
        description: msg,
        type: "error",
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // 1. Xóa các slide HERO đã bị gỡ
      await Promise.all(
        deletedHeroDbIds.map((id) => bannerApis.delete(id)),
      );

      // 2. Lưu danh sách HERO slides (chỉ lưu các slide đã có ảnh)
      await Promise.all(
        heroSlides
          .filter((slide): slide is HeroSlideItem & { image: string } => Boolean(slide.image))
          .map((slide, index) => {
            const payload = {
              type: "HERO" as const,
              pageKey: null,
              title: slide.title || null,
              imageUrl: slide.image,
              isActive: slide.visible,
              sortOrder: index,
            };
            return slide.dbId
              ? bannerApis.update(slide.dbId, payload)
              : bannerApis.create(payload);
          }),
      );

      // 3. Lưu banner từng trang con
      await Promise.all(
        pageBanners.map((banner, index) => {
          if (!banner.image) {
            return banner.dbId ? bannerApis.delete(banner.dbId) : Promise.resolve();
          }
          const payload = {
            type: "PAGE" as const,
            pageKey: banner.key,
            title: banner.pageName,
            imageUrl: banner.image,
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
                          {uploadingKey === slide.id ? "Đang tải..." : "Thay ảnh"}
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

              {/* Footer actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-5 py-3.5">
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
                          ? "Đổi ảnh banner"
                          : "Tải ảnh lên"}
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
