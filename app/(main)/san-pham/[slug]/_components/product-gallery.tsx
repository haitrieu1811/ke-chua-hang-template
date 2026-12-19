"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, ImageIcon, Loader2, Sparkles, X, ZoomIn } from "lucide-react";
import { useTranslations } from "next-intl";
import ProductImageDialog from "@/components/product-image-dialog";
import { cn } from "@/lib/utils";

const LS_SPOTLIGHT_KEY = "kkp_product_3d_intro_dismissed";

const Product3DViewer = dynamic(
  () => import("@/components/product-3d-viewer"),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-4/3 w-full items-center justify-center gap-2 rounded-2xl border border-border/80 bg-muted text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>Đang tải mô hình 3D...</span>
      </div>
    ),
  },
);

enum GalleryViewMode {
  PHOTOS = "photos",
  MODEL_3D = "3d",
}

interface ProductGalleryProps {
  images: string[];
  productName: string;
  tag: string;
  rackStyleKey?: string;
  isHot?: boolean;
}

export default function ProductGallery({
  images,
  productName,
  tag,
  rackStyleKey,
  isHot,
}: ProductGalleryProps) {
  const t = useTranslations("ProductDetailPage.gallery");
  const tIntro = useTranslations("Product3DIntro");
  const [viewMode, setViewMode] = React.useState<GalleryViewMode>(
    GalleryViewMode.PHOTOS,
  );
  const [activeImageIndex, setActiveImageIndex] = React.useState(0);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  // Spotlight "tắt đèn" chỉ focus vào nút Xem 3D
  const btn3DRef = React.useRef<HTMLButtonElement | null>(null);
  const [showSpotlight, setShowSpotlight] = React.useState(false);
  const [dontShowAgain, setDontShowAgain] = React.useState(false);
  const [spotRect, setSpotRect] = React.useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  const updateSpotRect = React.useCallback(() => {
    const el = btn3DRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSpotRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
  }, []);

  React.useEffect(() => {
    try {
      if (window.localStorage.getItem(LS_SPOTLIGHT_KEY) === "1") return;
      const timer = window.setTimeout(() => {
        updateSpotRect();
        setShowSpotlight(true);
      }, 600);
      return () => window.clearTimeout(timer);
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [updateSpotRect]);

  React.useEffect(() => {
    if (!showSpotlight) return;
    updateSpotRect();
    window.addEventListener("resize", updateSpotRect);
    window.addEventListener("scroll", updateSpotRect, { passive: true });
    return () => {
      window.removeEventListener("resize", updateSpotRect);
      window.removeEventListener("scroll", updateSpotRect);
    };
  }, [showSpotlight, updateSpotRect]);

  const closeSpotlight = React.useCallback(
    (switchTo3D = false) => {
      setShowSpotlight(false);
      if (dontShowAgain) {
        try {
          window.localStorage.setItem(LS_SPOTLIGHT_KEY, "1");
        } catch {
          // Bỏ qua
        }
      }
      if (switchTo3D) {
        setViewMode(GalleryViewMode.MODEL_3D);
      }
    },
    [dontShowAgain],
  );

  const displayImages =
    images.length > 0 ? images : ["/images/racking-selective.jpg"];
  const currentImage = displayImages[activeImageIndex] || displayImages[0];

  return (
    <div className="flex flex-col gap-3.5">
      {/* Thanh chuyển đổi Hình ảnh / Xem 3D */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center rounded-xl border border-border/80 bg-muted/60 p-1">
          <button
            type="button"
            onClick={() => setViewMode(GalleryViewMode.PHOTOS)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer",
              viewMode === GalleryViewMode.PHOTOS
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <ImageIcon className="size-3.5" />
            <span>Hình ảnh ({displayImages.length})</span>
          </button>
          <button
            ref={btn3DRef}
            type="button"
            onClick={() => {
              if (showSpotlight) {
                closeSpotlight(true);
              } else {
                setViewMode(GalleryViewMode.MODEL_3D);
              }
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer",
              showSpotlight && "relative z-[61] bg-primary text-primary-foreground shadow-lg ring-2 ring-orange-400",
              !showSpotlight &&
                (viewMode === GalleryViewMode.MODEL_3D
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"),
            )}
          >
            <Box className="size-3.5" />
            <span>Xem 3D</span>
          </button>
        </div>

        {viewMode === GalleryViewMode.MODEL_3D && (
          <span className="text-[11px] font-medium text-muted-foreground">
            Mô hình 3D minh họa theo tỷ lệ chuẩn
          </span>
        )}
      </div>

      {viewMode === GalleryViewMode.MODEL_3D ? (
        <Product3DViewer
          rackStyleKey={rackStyleKey || productName}
          categoryName={tag}
          productName={productName}
        />
      ) : (
        <>
          {/* Khung ảnh chính - Click vào sẽ mở Dialog phóng to xem rõ */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsDialogOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsDialogOpen(true);
              }
            }}
            aria-label={`Xem phóng to ${productName}`}
            className="group relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-border/80 bg-muted shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40 select-none"
          >
            <Image
              src={currentImage}
              alt={`${productName} - Ảnh ${activeImageIndex + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />

            {/* Huy hiệu sản phẩm */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
              <span
                className={`inline-block rounded-lg px-3 py-1.5 text-sm font-bold text-white shadow-md ${
                  isHot ? "bg-orange-500" : "bg-primary"
                }`}
              >
                {tag}
              </span>
            </div>

            {/* Nút chỉ báo xem phóng to */}
            <div className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-xl bg-black/60 px-3.5 py-2 text-sm font-medium text-white backdrop-blur-md opacity-90 group-hover:opacity-100 group-hover:bg-primary transition-all duration-300 shadow-md">
              <ZoomIn className="size-4" />
              <span>{t("zoomHint")}</span>
            </div>
          </div>

          {/* Dải ảnh Thumbnail thu nhỏ */}
          {displayImages.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {displayImages.map((img, idx) => {
                const isSelected = activeImageIndex === idx;
                return (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative aspect-4/3 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? "border-primary ring-2 ring-primary/30 shadow-sm"
                        : "border-border/80 hover:border-primary/50 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${productName} thumbnail ${idx + 1}`}
                      fill
                      sizes="(max-width: 1024px) 25vw, 12vw"
                      className="object-cover object-center"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Dialog xem ảnh chi tiết kích thước lớn */}
      <ProductImageDialog
        images={displayImages}
        productName={productName}
        tag={tag}
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        currentIndex={activeImageIndex}
        onIndexChange={setActiveImageIndex}
      />

      {/* Spotlight tắt đèn chỉ focus vào nút Xem 3D */}
      {showSpotlight && spotRect && (
        <>
          {/* Lớp nền tối che toàn màn hình trừ vùng nút Xem 3D */}
          <div
            className="fixed inset-0 z-[59]"
            onClick={() => closeSpotlight(false)}
          />
          <div
            className="pointer-events-none fixed z-[60] rounded-xl ring-2 ring-orange-400 transition-all duration-200"
            style={{
              top: spotRect.top - 5,
              left: spotRect.left - 5,
              width: spotRect.width + 10,
              height: spotRect.height + 10,
              boxShadow: "0 0 0 9999px rgba(2, 6, 23, 0.78)",
            }}
          />

          {/* Hộp giới thiệu chỉ thẳng vào nút Xem 3D */}
          <div
            role="dialog"
            aria-modal="true"
            className="fixed z-[62] w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-border/80 bg-card p-4 text-foreground shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            style={{
              top: spotRect.top + spotRect.height + 16,
              left: Math.max(
                16,
                Math.min(spotRect.left - 12, window.innerWidth - 356),
              ),
            }}
          >
            {/* Mũi tên trỏ lên nút Xem 3D */}
            <div
              className="absolute -top-2 size-4 rotate-45 border-t border-l border-border/80 bg-card"
              style={{
                left: Math.max(
                  20,
                  Math.min(
                    spotRect.left +
                      spotRect.width / 2 -
                      Math.max(
                        16,
                        Math.min(spotRect.left - 12, window.innerWidth - 356),
                      ) -
                      8,
                    300,
                  ),
                ),
              }}
            />

            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <Sparkles className="size-3" />
                <span>{tIntro("badge")}</span>
              </span>
              <button
                type="button"
                onClick={() => closeSpotlight(false)}
                aria-label={tIntro("closeBtn")}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <h3 className="mt-2.5 text-base font-black text-foreground">
              {tIntro("title")}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              {tIntro("desc")}
            </p>

            <label className="mt-3 flex items-center gap-2 rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-xs font-medium text-foreground cursor-pointer select-none hover:bg-muted/70 transition-colors">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="size-3.5 rounded border-border accent-primary cursor-pointer"
              />
              <span>{tIntro("dontShowAgain")}</span>
            </label>

            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => closeSpotlight(false)}
                className="rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                {tIntro("closeBtn")}
              </button>
              <button
                type="button"
                onClick={() => closeSpotlight(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <Box className="size-3.5" />
                <span>Xem 3D</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
