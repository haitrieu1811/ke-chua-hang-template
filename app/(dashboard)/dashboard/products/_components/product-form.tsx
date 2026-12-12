"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  ExternalLink,
  ImageIcon,
  Languages,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import z from "zod";

import { productCategoryApis } from "@/apis/category.api";
import mediaApis from "@/apis/media.api";
import productApis, { type CreateProductBodyType } from "@/apis/product.api";
import ProductImageDialog from "@/components/product-image-dialog";
import FilterTabs from "@/components/filter-tabs";
import ItemAnalyticsPanel from "@/components/item-analytics-panel";
import NumberInput from "@/components/number-input";
import QuickCreateCategoryDialog from "@/components/quick-create-category-dialog";
import RichTextEditor from "@/components/rich-text-editor";
import SeoScorePanel from "@/components/seo-score-panel";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import PATH from "@/constants/path";
import { HttpError } from "@/lib/http";
import { generateThumbnailFromTitle } from "@/lib/thumbnail-generator";

const LANGUAGES = [
  { id: "vi", label: "Tiếng Việt" },
  { id: "en", label: "English" },
  { id: "zh", label: "中文" },
] as const;

type LangCode = (typeof LANGUAGES)[number]["id"];

const ProductFormSchema = z.object({
  slug: z.string(),
  categoryId: z.string(),
  isContactPrice: z.boolean(),
  basePrice: z.string(),
  virtualPrice: z.string(),
  isActive: z.boolean(),
  showOnHome: z.boolean(),
  translations: z.object({
    vi: z.object({
      name: z.string().trim().min(1, { error: "Vui lòng nhập tên sản phẩm (Tiếng Việt)" }),
      description: z.string(),
    }),
    en: z.object({
      name: z.string(),
      description: z.string(),
    }),
    zh: z.object({
      name: z.string(),
      description: z.string(),
    }),
  }),
});

type ProductFormValues = z.infer<typeof ProductFormSchema>;

type GalleryImageItem = {
  id: string;
  url: string;
  file?: File;
};

const DEFAULT_VALUES: ProductFormValues = {
  slug: "",
  categoryId: "none",
  isContactPrice: false,
  basePrice: "",
  virtualPrice: "",
  isActive: true,
  showOnHome: false,
  translations: {
    vi: { name: "", description: "" },
    en: { name: "", description: "" },
    zh: { name: "", description: "" },
  },
};

export default function ProductForm({ productId }: { productId?: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = Boolean(productId);

  const [activeTab, setActiveTab] = React.useState<"editor" | "analytics">(
    "editor",
  );
  const [activeLang, setActiveLang] = React.useState<LangCode>("vi");
  const [thumbnail, setThumbnail] = React.useState<string | null>(null);
  const [thumbnailFile, setThumbnailFile] = React.useState<File | null>(null);
  const [galleryImages, setGalleryImages] = React.useState<GalleryImageItem[]>(
    [],
  );
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [previewIndex, setPreviewIndex] = React.useState(0);

  const previewImages = React.useMemo(() => {
    const list: string[] = [];
    if (thumbnail) list.push(thumbnail);
    for (const img of galleryImages) {
      if (img.url && !list.includes(img.url)) list.push(img.url);
    }
    return list;
  }, [thumbnail, galleryImages]);

  const openImagePreview = (url: string) => {
    const idx = previewImages.indexOf(url);
    setPreviewIndex(idx >= 0 ? idx : 0);
    setPreviewOpen(true);
  };
  const [uploading, setUploading] = React.useState(false);
  const [translating, setTranslating] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(ProductFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const isContactPrice = useWatch({
    control: form.control,
    name: "isContactPrice",
  });
  const selectedCategoryId = useWatch({
    control: form.control,
    name: "categoryId",
  });
  const viNameValue = useWatch({
    control: form.control,
    name: "translations.vi.name",
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["product-categories-select"],
    queryFn: () => productCategoryApis.list({ languageId: "vi" }),
  });

  const { data: productData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ["product-detail", productId],
    queryFn: () => productApis.getById(productId as number),
    enabled: Boolean(productId),
  });

  React.useEffect(() => {
    if (!productData) return;
    const item = productData.payload;
    setThumbnail(item.thumbnail);
    setThumbnailFile(null);

    try {
      const parsedImages = item.images ? (JSON.parse(item.images) as unknown) : [];
      if (Array.isArray(parsedImages)) {
        setGalleryImages(
          parsedImages
            .filter((u): u is string => typeof u === "string" && u.length > 0)
            .map((url, idx) => ({ id: `existing-${idx}-${url}`, url })),
        );
      } else {
        setGalleryImages([]);
      }
    } catch {
      setGalleryImages([]);
    }

    const trDraft = {
      vi: { name: "", description: "" },
      en: { name: "", description: "" },
      zh: { name: "", description: "" },
    };
    for (const tr of item.translations) {
      if (
        tr.languageId === "vi" ||
        tr.languageId === "en" ||
        tr.languageId === "zh"
      ) {
        trDraft[tr.languageId] = {
          name: tr.name,
          description: tr.description ?? "",
        };
      }
    }

    form.reset({
      slug: item.slug ?? "",
      categoryId: item.categoryId ? String(item.categoryId) : "none",
      isContactPrice: item.basePrice === null && item.virtualPrice === null,
      basePrice: item.basePrice !== null ? String(item.basePrice) : "",
      virtualPrice:
        item.virtualPrice !== null ? String(item.virtualPrice) : "",
      isActive: item.isActive,
      showOnHome: item.showOnHome,
      translations: trDraft,
    });
  }, [productData, form]);

  const categories = categoriesData?.payload?.data ?? [];
  const selectedCategoryLabel =
    selectedCategoryId === "none"
      ? "Không chọn danh mục"
      : categories.find((c) => String(c.id) === selectedCategoryId)
          ?.translations[0]?.name ||
        categories.find((c) => String(c.id) === selectedCategoryId)?.slug ||
        "Chọn danh mục sản phẩm";

  const handleGenerateThumbnail = async () => {
    const title = form.getValues("translations.vi.name")?.trim();
    if (!title) return;
    try {
      const { file, previewUrl } = await generateThumbnailFromTitle({
        title,
        badge:
          selectedCategoryId !== "none" ? selectedCategoryLabel : undefined,
        type: "product",
      });
      setThumbnailFile(file);
      setThumbnail(previewUrl);
      toast.add({
        title: "Đã tạo ảnh đại diện từ tên sản phẩm",
        type: "success",
      });
    } catch {
      toast.add({
        title: "Không thể tạo ảnh tự động",
        type: "error",
      });
    }
  };

  const handleSelectThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setThumbnailFile(file);
    setThumbnail(URL.createObjectURL(file));
  };

  const handleSelectGalleryImages = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    setGalleryImages((prev) => [
      ...prev,
      ...files.map((file, idx) => ({
        id: `pending-${Date.now()}-${idx}`,
        url: URL.createObjectURL(file),
        file,
      })),
    ]);
  };

  const handleRemoveGalleryImage = (id: string) => {
    setGalleryImages((prev) => prev.filter((item) => item.id !== id));
  };

  const requestAutoTranslate = async (viName: string, viDesc: string) => {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: viName, description: viDesc }),
    });
    if (!res.ok) return null;
    return res.json() as Promise<{
      en: { name: string; description: string };
      zh: { name: string; description: string };
    }>;
  };

  const handleAutoTranslate = async () => {
    const vi = form.getValues("translations.vi");
    if (!vi.name.trim()) {
      setActiveLang("vi");
      form.setError("translations.vi.name", {
        message: "Vui lòng nhập Tên sản phẩm bằng Tiếng Việt trước khi dịch.",
      });
      return;
    }

    setFormError(null);
    setTranslating(true);
    try {
      const translated = await requestAutoTranslate(vi.name, vi.description);
      if (!translated) {
        toast.add({ title: "Dịch tự động thất bại", type: "error" });
        return;
      }
      const curEn = form.getValues("translations.en");
      const curZh = form.getValues("translations.zh");
      form.setValue("translations.en", {
        name: translated.en.name || curEn.name,
        description: translated.en.description || curEn.description,
      });
      form.setValue("translations.zh", {
        name: translated.zh.name || curZh.name,
        description: translated.zh.description || curZh.description,
      });
      toast.add({
        title: "Đã tự động dịch sang Tiếng Anh & Tiếng Trung",
        type: "success",
      });
    } finally {
      setTranslating(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: (body: CreateProductBodyType) =>
      isEdit
        ? productApis.update(productId as number, body)
        : productApis.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      if (isEdit && productId) {
        queryClient.invalidateQueries({
          queryKey: ["product-detail", productId],
        });
      }
      if (!isEdit) {
        form.reset(DEFAULT_VALUES);
        setThumbnail(null);
        setThumbnailFile(null);
        setGalleryImages([]);
        setActiveLang("vi");
      }
      toast.add({
        title: isEdit
          ? "Cập nhật sản phẩm thành công"
          : "Tạo sản phẩm mới thành công",
        type: "success",
      });
      if (!isEdit) {
        router.push(PATH.DASHBOARD_PRODUCTS);
      }
    },
    onError: (error) => {
      if (error instanceof HttpError) {
        const msg = Array.isArray(error.payload?.message)
          ? error.payload.message
              .map((m: { message: string }) => m.message)
              .join(", ")
          : error.payload?.message || "Lưu sản phẩm thất bại";
        setFormError(msg);
      } else {
        setFormError("Không thể kết nối máy chủ");
      }
    },
  });

  const onSubmit = form.handleSubmit(
    async (values) => {
      setFormError(null);

      let working = values.translations;
      const viName = working.vi.name.trim();
      const viDesc = working.vi.description.trim();

      if (viName && (!working.en.name.trim() || !working.zh.name.trim())) {
        setTranslating(true);
        try {
          const translated = await requestAutoTranslate(viName, viDesc);
          if (translated) {
            working = {
              ...working,
              en: {
                name: working.en.name.trim() || translated.en.name,
                description:
                  working.en.description.trim() || translated.en.description,
              },
              zh: {
                name: working.zh.name.trim() || translated.zh.name,
                description:
                  working.zh.description.trim() || translated.zh.description,
              },
            };
            form.setValue("translations", working);
          }
        } catch {
          // Bỏ qua nếu dịch lỗi
        } finally {
          setTranslating(false);
        }
      }

      const validTranslations = LANGUAGES.filter(
        (lang) => working[lang.id].name.trim().length > 0,
      ).map((lang) => ({
        languageId: lang.id,
        name: working[lang.id].name.trim(),
        description: working[lang.id].description.trim() || null,
      }));

      let finalThumbnail = thumbnail;
      const pendingGalleryFiles = galleryImages
        .filter((item): item is GalleryImageItem & { file: File } =>
          Boolean(item.file),
        )
        .map((item) => item.file);
      let finalGalleryUrls: string[] = galleryImages
        .filter((item) => !item.file)
        .map((item) => item.url);

      if (thumbnailFile || pendingGalleryFiles.length > 0) {
        setUploading(true);
        try {
          if (thumbnailFile) {
            const res = await mediaApis.uploadImage(thumbnailFile);
            finalThumbnail = res.payload.url;
          }
          if (pendingGalleryFiles.length > 0) {
            const res = await mediaApis.uploadImages(pendingGalleryFiles);
            finalGalleryUrls = [
              ...finalGalleryUrls,
              ...res.payload.data.map((f) => f.url),
            ];
          }
        } catch {
          setFormError("Tải ảnh lên thất bại, vui lòng thử lại.");
          setUploading(false);
          return;
        } finally {
          setUploading(false);
        }
      }

      saveMutation.mutate({
        slug: values.slug.trim() || null,
        thumbnail: finalThumbnail,
        images:
          finalGalleryUrls.length > 0 ? JSON.stringify(finalGalleryUrls) : null,
        basePrice: values.isContactPrice
          ? null
          : values.basePrice.trim()
            ? Number(values.basePrice)
            : null,
        virtualPrice: values.isContactPrice
          ? null
          : values.virtualPrice.trim()
            ? Number(values.virtualPrice)
            : null,
        categoryId:
          values.categoryId && values.categoryId !== "none"
            ? Number(values.categoryId)
            : null,
        isActive: values.isActive,
        showOnHome: values.showOnHome,
        translations: validTranslations,
      });
    },
    () => {
      setActiveLang("vi");
    },
  );

  const watchedTranslations = useWatch({
    control: form.control,
    name: "translations",
  });
  const watchedViName = watchedTranslations?.vi?.name ?? "";

  if (isEdit && isLoadingDetail) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>Đang tải thông tin sản phẩm...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header + Nút quay lại + Hành động */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link
            href={PATH.DASHBOARD_PRODUCTS}
            aria-label="Quay lại danh sách sản phẩm"
            title="Quay lại danh sách sản phẩm"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
          >
            <ChevronLeft className="size-5" />
          </Link>
          <h1 className="truncate text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            {isEdit
              ? watchedViName?.trim() || "Chỉnh sửa sản phẩm"
              : "Thêm sản phẩm mới"}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {isEdit && productData?.payload?.slug && (
            <Link
              href={`${PATH.PRODUCT}/${PATH.PRODUCT_DETAIL(productData.payload.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card px-4 py-2.5 text-sm font-bold text-foreground hover:border-primary/40 hover:text-primary transition-colors"
            >
              <ExternalLink className="size-4 text-orange-500" />
              <span className="hidden sm:inline">Xem trên web</span>
            </Link>
          )}
          <Link
            href={PATH.DASHBOARD_PRODUCTS}
            className="rounded-xl border border-border/80 bg-card px-5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            Hủy
          </Link>
          <button
            type="submit"
            form="product-form"
            disabled={saveMutation.isPending || translating || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saveMutation.isPending || translating || uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            <span>
              {uploading
                ? "Đang tải ảnh..."
                : translating
                  ? "Đang dịch..."
                  : isEdit
                    ? "Lưu thay đổi"
                    : "Tạo sản phẩm"}
            </span>
          </button>
        </div>
      </div>

      {/* Tabs: Thông tin & Nội dung / Phân tích truy cập */}
      <FilterTabs
        value={activeTab}
        onChange={setActiveTab}
        items={[
          { value: "editor", label: "Thông tin & Nội dung" },
          { value: "analytics", label: "Phân tích truy cập" },
        ]}
      />

      {activeTab === "analytics" && (
        <ItemAnalyticsPanel
          path={
            isEdit && productData?.payload?.slug
              ? `${PATH.PRODUCT}/${PATH.PRODUCT_DETAIL(productData.payload.slug)}`
              : null
          }
          itemLabel="sản phẩm"
        />
      )}

      <form
        id="product-form"
        onSubmit={onSubmit}
        className={activeTab === "analytics" ? "hidden" : "space-y-6"}
      >
        {formError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {formError}
          </div>
        )}

        {/* Chấm điểm SEO thời gian thực */}
        <SeoScorePanel
          type="product"
          title={watchedTranslations?.vi?.name ?? ""}
          htmlContent={watchedTranslations?.vi?.description ?? ""}
          hasThumbnail={Boolean(thumbnail)}
          thumbnailUrl={thumbnail}
          galleryCount={galleryImages.length}
          hasCategory={selectedCategoryId !== "none"}
          hasEnTranslation={Boolean(watchedTranslations?.en?.name?.trim())}
          hasZhTranslation={Boolean(watchedTranslations?.zh?.name?.trim())}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* CỘT TRÁI (8 cột): Hình ảnh & Nội dung */}
          <div className="lg:col-span-8 space-y-6">
            {/* Nhóm 1: Hình ảnh sản phẩm */}
            <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs space-y-5">
              <div className="border-b border-border/60 pb-4">
                <h2 className="text-base font-black uppercase text-foreground">
                  1. Hình ảnh sản phẩm
                </h2>
                <p className="text-xs text-muted-foreground">
                  Ảnh đại diện và bộ sưu tập ảnh chi tiết (ảnh sẽ được tải lên khi bấm lưu)
                </p>
              </div>

              {/* Ảnh đại diện */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div
                  role={thumbnail ? "button" : undefined}
                  tabIndex={thumbnail ? 0 : undefined}
                  onClick={() => thumbnail && openImagePreview(thumbnail)}
                  title={thumbnail ? "Nhấn để xem phóng to ảnh" : undefined}
                  className={`relative h-28 w-40 shrink-0 overflow-hidden rounded-xl border border-border/80 bg-muted flex items-center justify-center ${
                    thumbnail ? "cursor-zoom-in hover:border-primary/60 transition-colors" : ""
                  }`}
                >
                  {thumbnail ? (
                    <Image
                      src={thumbnail}
                      alt="Thumbnail"
                      fill
                      unoptimized={thumbnail.startsWith("blob:")}
                      sizes="160px"
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="size-8 text-muted-foreground/40" />
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer">
                      <Upload className="size-3.5" />
                      <span>Chọn ảnh đại diện</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleSelectThumbnail}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateThumbnail}
                      disabled={!viNameValue?.trim()}
                      title={
                        viNameValue?.trim()
                          ? "Tự động tạo ảnh thumbnail từ tên sản phẩm"
                          : "Nhập tên sản phẩm (Tiếng Việt) trước để tạo ảnh"
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/10 px-3.5 py-2 text-xs font-bold text-orange-600 dark:text-orange-400 hover:bg-orange-500 hover:text-white disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <Wand2 className="size-3.5" />
                      <span>Tự tạo ảnh từ tiêu đề</span>
                    </button>
                    {thumbnail && (
                      <button
                        type="button"
                        onClick={() => {
                          setThumbnail(null);
                          setThumbnailFile(null);
                        }}
                        className="ml-1 text-xs font-semibold text-destructive hover:underline cursor-pointer"
                      >
                        Gỡ ảnh
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Dung lượng tối đa 10MB. Nhập tên sản phẩm tiếng Việt để dùng nút tự tạo ảnh.
                  </p>
                </div>
              </div>

              {/* Danh sách hình ảnh sản phẩm (Gallery) */}
              <div className="space-y-3 rounded-xl border border-border/80 bg-muted/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Bộ sưu tập ảnh chi tiết ({galleryImages.length})
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Chọn nhiều ảnh để hiển thị ở trang chi tiết sản phẩm.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer">
                    <Plus className="size-3.5" />
                    <span>Thêm ảnh</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleSelectGalleryImages}
                    />
                  </label>
                </div>

                {galleryImages.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {galleryImages.map((img) => (
                      <div
                        key={img.id}
                        className="group relative aspect-4/3 overflow-hidden rounded-xl border border-border/80 bg-background"
                      >
                        <Image
                          src={img.url}
                          alt="Ảnh sản phẩm"
                          fill
                          unoptimized={img.url.startsWith("blob:")}
                          sizes="160px"
                          onClick={() => openImagePreview(img.url)}
                          className="object-cover cursor-zoom-in"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryImage(img.id)}
                          aria-label="Xóa ảnh này"
                          className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-destructive transition-colors cursor-pointer"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Nhóm 2: Thông tin chung & Nội dung đa ngôn ngữ */}
            <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4">
                <div>
                  <h2 className="text-base font-black uppercase text-foreground">
                    2. Thông tin sản phẩm
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Nhập tên và mô tả chi tiết theo từng ngôn ngữ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAutoTranslate}
                  disabled={translating || !viNameValue?.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {translating ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Languages className="size-3.5" />
                  )}
                  <span>
                    {translating ? "Đang dịch..." : "Tự động dịch EN & ZH"}
                  </span>
                </button>
              </div>

              <FilterTabs
                value={activeLang}
                onChange={setActiveLang}
                items={LANGUAGES.map((l) => ({ value: l.id, label: l.label }))}
              />

              <div className="space-y-4">
                <Controller
                  key={`name-${activeLang}`}
                  control={form.control}
                  name={`translations.${activeLang}.name`}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>
                        Tên sản phẩm (
                        {LANGUAGES.find((l) => l.id === activeLang)?.label}){" "}
                        {activeLang === "vi" && (
                          <span className="text-destructive">*</span>
                        )}
                      </FieldLabel>
                      <input
                        {...field}
                        aria-invalid={fieldState.invalid}
                        placeholder={`Nhập tên sản phẩm (${activeLang.toUpperCase()})`}
                        className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  key={`desc-${activeLang}`}
                  control={form.control}
                  name={`translations.${activeLang}.description`}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel>
                        Mô tả chi tiết (
                        {LANGUAGES.find((l) => l.id === activeLang)?.label})
                      </FieldLabel>
                      <RichTextEditor
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Nhập mô tả chi tiết sản phẩm, có thể chèn thêm ảnh minh họa..."
                      />
                    </Field>
                  )}
                />

                <p className="flex items-start gap-1.5 text-xs text-muted-foreground leading-relaxed">
                  <Sparkles className="size-3.5 text-orange-500 shrink-0 mt-0.5" />
                  <span>
                    Bạn chỉ cần nhập <strong>Tiếng Việt</strong> — không bắt
                    buộc nhập cả 3 ngôn ngữ. Hệ thống sẽ tự động dịch sang{" "}
                    <strong>Tiếng Anh</strong> &amp;{" "}
                    <strong>Tiếng Trung</strong> khi bạn bấm{" "}
                    <em>Tự động dịch</em> hoặc khi bấm lưu.
                  </span>
                </p>
              </div>
            </section>
          </div>

          {/* CỘT PHẢI (4 cột): Phân loại, Giá bán & Trạng thái */}
          <div className="lg:col-span-4 space-y-6">
            {/* Nhóm 3: Phân loại & Đường dẫn */}
            <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-4">
              <div className="border-b border-border/60 pb-3">
                <h2 className="text-sm font-black uppercase text-foreground">
                  3. Phân loại &amp; Đường dẫn
                </h2>
              </div>

              <Controller
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <Field>
                    <div className="flex items-center justify-between gap-2">
                      <FieldLabel>Danh mục sản phẩm</FieldLabel>
                      <QuickCreateCategoryDialog
                        type="product"
                        onCreated={(id) => field.onChange(String(id))}
                      />
                    </div>
                    <Select
                      value={field.value}
                      onValueChange={(val) => field.onChange(val ?? "none")}
                    >
                      <SelectTrigger className="w-full rounded-xl">
                        <SelectValue>{selectedCategoryLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Không chọn danh mục</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={String(cat.id)}>
                            {cat.translations[0]?.name || cat.slug}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Đường dẫn sản phẩm (Slug)</FieldLabel>
                    <input
                      {...field}
                      placeholder="VD: ke-selective-pallet"
                      className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm font-mono text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Tùy chọn. Nếu để trống, hệ thống sẽ tự động tạo slug từ tên sản phẩm tiếng Việt.
                    </p>
                  </Field>
                )}
              />
            </section>

            {/* Nhóm 4: Giá bán */}
            <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-4">
              <div className="border-b border-border/60 pb-3">
                <h2 className="text-sm font-black uppercase text-foreground">
                  4. Giá sản phẩm
                </h2>
              </div>

              <Controller
                control={form.control}
                name="isContactPrice"
                render={({ field }) => (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/20 px-3.5 py-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Giá &quot;Liên hệ&quot;
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Hiển thị &quot;Liên hệ&quot; thay vì giá tiền
                      </p>
                    </div>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                )}
              />

              {!isContactPrice && (
                <div className="space-y-3">
                  <Controller
                    control={form.control}
                    name="basePrice"
                    render={({ field }) => (
                      <Field>
                        <FieldLabel>Giá bán (VNĐ)</FieldLabel>
                        <NumberInput
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          name={field.name}
                          placeholder="VD: 1,850,000"
                        />
                      </Field>
                    )}
                  />

                  <Controller
                    control={form.control}
                    name="virtualPrice"
                    render={({ field }) => (
                      <Field>
                        <FieldLabel>Giá gốc (VNĐ)</FieldLabel>
                        <NumberInput
                          value={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          name={field.name}
                          placeholder="VD: 2,100,000"
                        />
                      </Field>
                    )}
                  />
                </div>
              )}
            </section>

            {/* Nhóm 5: Trạng thái hiển thị */}
            <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-3">
              <div className="border-b border-border/60 pb-3">
                <h2 className="text-sm font-black uppercase text-foreground">
                  5. Trạng thái hiển thị
                </h2>
              </div>

              <Controller
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background px-3.5 py-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Hiển thị trên website
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Bật/tắt sản phẩm công khai
                      </p>
                    </div>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                )}
              />

              <Controller
                control={form.control}
                name="showOnHome"
                render={({ field }) => (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background px-3.5 py-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Hiển thị ở trang chủ
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Đưa sản phẩm ra mục nổi bật
                      </p>
                    </div>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                )}
              />
            </section>
          </div>
        </div>
      </form>

      {/* Dialog xem trước phóng to ảnh đã chọn */}
      <ProductImageDialog
        images={previewImages}
        productName={watchedViName?.trim() || "Xem trước hình ảnh sản phẩm"}
        tag="Xem trước ảnh"
        description="Xem phóng to ảnh đại diện và bộ sưu tập hình ảnh sản phẩm trước khi lưu."
        isOpen={previewOpen}
        onOpenChange={setPreviewOpen}
        currentIndex={previewIndex}
        onIndexChange={setPreviewIndex}
      />
    </div>
  );
}
