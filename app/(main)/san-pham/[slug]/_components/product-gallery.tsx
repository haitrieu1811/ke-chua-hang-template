"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, ImageIcon, Loader2, ZoomIn } from "lucide-react";
import { useTranslations } from "next-intl";
import ProductImageDialog from "@/components/product-image-dialog";
import { cn } from "@/lib/utils";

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
  MODEL_3D = "3d",
  PHOTOS = "photos",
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
  const t3d = useTranslations("Product3DViewer");
  const [viewMode, setViewMode] = React.useState<GalleryViewMode>(
    GalleryViewMode.MODEL_3D,
  );
  const [activeImageIndex, setActiveImageIndex] = React.useState(0);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const displayImages =
    images.length > 0 ? images : ["/images/racking-selective.jpg"];
  const currentImage = displayImages[activeImageIndex] || displayImages[0];

  return (
    <div className="flex flex-col gap-3.5">
      {/* Thanh chuyển đổi Xem 3D / Hình ảnh */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center rounded-xl border border-border/80 bg-muted/60 p-1">
          <button
            type="button"
            onClick={() => setViewMode(GalleryViewMode.MODEL_3D)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer",
              viewMode === GalleryViewMode.MODEL_3D
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Box className="size-3.5" />
            <span>{t3d("tab3d")}</span>
          </button>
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
            <span>{t3d("tabPhotos", { count: displayImages.length })}</span>
          </button>
        </div>

        {viewMode === GalleryViewMode.MODEL_3D && (
          <span className="text-[11px] font-medium text-muted-foreground">
            {t3d("scaleNote")}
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
    </div>
  );
}
