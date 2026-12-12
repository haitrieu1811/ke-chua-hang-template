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
  Save,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import z from "zod";

import { postCategoryApis } from "@/apis/category.api";
import mediaApis from "@/apis/media.api";
import postApis, { type CreatePostBodyType } from "@/apis/post.api";
import ProductImageDialog from "@/components/product-image-dialog";
import FilterTabs from "@/components/filter-tabs";
import ItemAnalyticsPanel from "@/components/item-analytics-panel";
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

const PostFormSchema = z.object({
  slug: z.string(),
  categoryId: z.string(),
  isPublished: z.boolean(),
  showOnHome: z.boolean(),
  translations: z.object({
    vi: z.object({
      title: z
        .string()
        .trim()
        .min(1, { error: "Vui lòng nhập tiêu đề bài viết (Tiếng Việt)" }),
      content: z
        .string()
        .refine(
          (val) => val.replace(/<[^>]*>/g, "").trim().length > 0 || val.includes("<img"),
          { error: "Vui lòng nhập nội dung bài viết (Tiếng Việt)" },
        ),
    }),
    en: z.object({
      title: z.string(),
      content: z.string(),
    }),
    zh: z.object({
      title: z.string(),
      content: z.string(),
    }),
  }),
});

type PostFormValues = z.infer<typeof PostFormSchema>;

const DEFAULT_VALUES: PostFormValues = {
  slug: "",
  categoryId: "none",
  isPublished: true,
  showOnHome: false,
  translations: {
    vi: { title: "", content: "" },
    en: { title: "", content: "" },
    zh: { title: "", content: "" },
  },
};

export default function PostForm({ postId }: { postId?: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = Boolean(postId);

  const [activeTab, setActiveTab] = React.useState<"editor" | "analytics">(
    "editor",
  );
  const [activeLang, setActiveLang] = React.useState<LangCode>("vi");
  const [thumbnail, setThumbnail] = React.useState<string | null>(null);
  const [thumbnailFile, setThumbnailFile] = React.useState<File | null>(null);
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [previewIndex, setPreviewIndex] = React.useState(0);
  const [uploading, setUploading] = React.useState(false);
  const [translating, setTranslating] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(PostFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const selectedCategoryId = useWatch({
    control: form.control,
    name: "categoryId",
  });
  const viTitleValue = useWatch({
    control: form.control,
    name: "translations.vi.title",
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["post-categories-select"],
    queryFn: () => postCategoryApis.list({ languageId: "vi" }),
  });

  const { data: postData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ["post-detail", postId],
    queryFn: () => postApis.getById(postId as number),
    enabled: Boolean(postId),
  });

  React.useEffect(() => {
    if (!postData) return;
    const item = postData.payload;
    setThumbnail(item.thumbnail);
    setThumbnailFile(null);

    const trDraft = {
      vi: { title: "", content: "" },
      en: { title: "", content: "" },
      zh: { title: "", content: "" },
    };
    for (const tr of item.translations) {
      if (
        tr.languageId === "vi" ||
        tr.languageId === "en" ||
        tr.languageId === "zh"
      ) {
        trDraft[tr.languageId] = {
          title: tr.title,
          content: tr.content,
        };
      }
    }

    form.reset({
      slug: item.slug ?? "",
      categoryId: item.categoryId ? String(item.categoryId) : "none",
      isPublished: item.isPublished,
      showOnHome: item.showOnHome,
      translations: trDraft,
    });
  }, [postData, form]);

  const categories = categoriesData?.payload?.data ?? [];
  const selectedCategoryLabel =
    selectedCategoryId === "none"
      ? "Không chọn danh mục"
      : categories.find((c) => String(c.id) === selectedCategoryId)
          ?.translations[0]?.name ||
        categories.find((c) => String(c.id) === selectedCategoryId)?.slug ||
        "Chọn danh mục bài viết";

  const handleGenerateThumbnail = async () => {
    const title = form.getValues("translations.vi.title")?.trim();
    if (!title) return;
    try {
      const { file, previewUrl } = await generateThumbnailFromTitle({
        title,
        badge:
          selectedCategoryId !== "none" ? selectedCategoryLabel : undefined,
        type: "post",
      });
      setThumbnailFile(file);
      setThumbnail(previewUrl);
      toast.add({
        title: "Đã tạo ảnh bìa từ tiêu đề bài viết",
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

  const requestAutoTranslate = async (viTitle: string, viContent: string) => {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: viTitle, description: viContent }),
    });
    if (!res.ok) return null;
    return res.json() as Promise<{
      en: { name: string; description: string };
      zh: { name: string; description: string };
    }>;
  };

  const handleAutoTranslate = async () => {
    const vi = form.getValues("translations.vi");
    if (!vi.title.trim()) {
      setActiveLang("vi");
      form.setError("translations.vi.title", {
        message: "Vui lòng nhập Tiêu đề bài viết bằng Tiếng Việt trước khi dịch.",
      });
      return;
    }

    setFormError(null);
    setTranslating(true);
    try {
      const translated = await requestAutoTranslate(vi.title, vi.content);
      if (!translated) {
        toast.add({ title: "Dịch tự động thất bại", type: "error" });
        return;
      }
      const curEn = form.getValues("translations.en");
      const curZh = form.getValues("translations.zh");
      form.setValue("translations.en", {
        title: translated.en.name || curEn.title,
        content: translated.en.description || curEn.content,
      });
      form.setValue("translations.zh", {
        title: translated.zh.name || curZh.title,
        content: translated.zh.description || curZh.content,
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
    mutationFn: (body: CreatePostBodyType) =>
      isEdit ? postApis.update(postId as number, body) : postApis.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      if (isEdit && postId) {
        queryClient.invalidateQueries({ queryKey: ["post-detail", postId] });
      }
      if (!isEdit) {
        form.reset(DEFAULT_VALUES);
        setThumbnail(null);
        setThumbnailFile(null);
        setActiveLang("vi");
      }
      toast.add({
        title: isEdit
          ? "Cập nhật bài viết thành công"
          : "Tạo bài viết mới thành công",
        type: "success",
      });
      if (!isEdit) {
        router.push(PATH.DASHBOARD_POSTS);
      }
    },
    onError: (error) => {
      if (error instanceof HttpError) {
        const msg = Array.isArray(error.payload?.message)
          ? error.payload.message
              .map((m: { message: string }) => m.message)
              .join(", ")
          : error.payload?.message || "Lưu bài viết thất bại";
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
      const viTitle = working.vi.title.trim();
      const viContent = working.vi.content.trim();

      if (viTitle && (!working.en.title.trim() || !working.zh.title.trim())) {
        setTranslating(true);
        try {
          const translated = await requestAutoTranslate(viTitle, viContent);
          if (translated) {
            working = {
              ...working,
              en: {
                title: working.en.title.trim() || translated.en.name,
                content:
                  working.en.content.trim() || translated.en.description,
              },
              zh: {
                title: working.zh.title.trim() || translated.zh.name,
                content:
                  working.zh.content.trim() || translated.zh.description,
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
        (lang) =>
          working[lang.id].title.trim().length > 0 &&
          working[lang.id].content.trim().length > 0,
      ).map((lang) => ({
        languageId: lang.id,
        title: working[lang.id].title.trim(),
        content: working[lang.id].content.trim(),
      }));

      let finalThumbnail = thumbnail;
      if (thumbnailFile) {
        setUploading(true);
        try {
          const res = await mediaApis.uploadImage(thumbnailFile);
          finalThumbnail = res.payload.url;
        } catch {
          setFormError("Tải ảnh bìa lên thất bại, vui lòng thử lại.");
          setUploading(false);
          return;
        } finally {
          setUploading(false);
        }
      }

      saveMutation.mutate({
        slug: values.slug.trim() || null,
        thumbnail: finalThumbnail,
        categoryId:
          values.categoryId && values.categoryId !== "none"
            ? Number(values.categoryId)
            : null,
        isPublished: values.isPublished,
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
  const watchedViTitle = watchedTranslations?.vi?.title ?? "";

  if (isEdit && isLoadingDetail) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>Đang tải thông tin bài viết...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header + Nút quay lại + Hành động */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link
            href={PATH.DASHBOARD_POSTS}
            aria-label="Quay lại danh sách bài viết"
            title="Quay lại danh sách bài viết"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
          >
            <ChevronLeft className="size-5" />
          </Link>
          <h1 className="truncate text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            {isEdit
              ? watchedViTitle?.trim() || "Chỉnh sửa bài viết"
              : "Viết bài mới"}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {isEdit && postData?.payload?.slug && (
            <Link
              href={`${PATH.ARTICLES}/${PATH.ARTICLE_DETAIL(postData.payload.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-card px-4 py-2.5 text-sm font-bold text-foreground hover:border-primary/40 hover:text-primary transition-colors"
            >
              <ExternalLink className="size-4 text-orange-500" />
              <span className="hidden sm:inline">Xem trên web</span>
            </Link>
          )}
          <Link
            href={PATH.DASHBOARD_POSTS}
            className="rounded-xl border border-border/80 bg-card px-5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            Hủy
          </Link>
          <button
            type="submit"
            form="post-form"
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
                    : "Tạo bài viết"}
            </span>
          </button>
        </div>
      </div>

      {/* Tabs: Nội dung bài viết / Phân tích truy cập */}
      <FilterTabs
        value={activeTab}
        onChange={setActiveTab}
        items={[
          { value: "editor", label: "Nội dung bài viết" },
          { value: "analytics", label: "Phân tích truy cập" },
        ]}
      />

      {activeTab === "analytics" && (
        <ItemAnalyticsPanel
          path={
            isEdit && postData?.payload?.slug
              ? `${PATH.ARTICLES}/${PATH.ARTICLE_DETAIL(postData.payload.slug)}`
              : null
          }
          itemLabel="bài viết"
        />
      )}

      <form
        id="post-form"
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
          type="post"
          title={watchedTranslations?.vi?.title ?? ""}
          htmlContent={watchedTranslations?.vi?.content ?? ""}
          hasThumbnail={Boolean(thumbnail)}
          thumbnailUrl={thumbnail}
          hasCategory={selectedCategoryId !== "none"}
          hasEnTranslation={Boolean(watchedTranslations?.en?.title?.trim())}
          hasZhTranslation={Boolean(watchedTranslations?.zh?.title?.trim())}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* CỘT TRÁI (8 cột): Ảnh bìa & Nội dung */}
          <div className="lg:col-span-8 space-y-6">
            {/* Nhóm 1: Ảnh bìa bài viết */}
            <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs space-y-5">
              <div className="border-b border-border/60 pb-4">
                <h2 className="text-base font-black uppercase text-foreground">
                  1. Ảnh bìa bài viết
                </h2>
                <p className="text-xs text-muted-foreground">
                  Ảnh đại diện hiển thị trên danh sách tin tức và kết quả tìm kiếm (tải lên khi bấm lưu)
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div
                  role={thumbnail ? "button" : undefined}
                  tabIndex={thumbnail ? 0 : undefined}
                  onClick={() => {
                    if (thumbnail) {
                      setPreviewIndex(0);
                      setPreviewOpen(true);
                    }
                  }}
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
                      <span>Chọn ảnh bìa</span>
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
                      disabled={!viTitleValue?.trim()}
                      title={
                        viTitleValue?.trim()
                          ? "Tự động tạo ảnh bìa từ tiêu đề bài viết"
                          : "Nhập tiêu đề bài viết (Tiếng Việt) trước để tạo ảnh"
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
                    Dung lượng tối đa 10MB. Nhập tiêu đề bài viết tiếng Việt để dùng nút tự tạo ảnh.
                  </p>
                </div>
              </div>
            </section>

            {/* Nhóm 2: Nội dung bài viết */}
            <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4">
                <div>
                  <h2 className="text-base font-black uppercase text-foreground">
                    2. Nội dung bài viết
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Nhập tiêu đề và nội dung chi tiết theo từng ngôn ngữ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAutoTranslate}
                  disabled={translating || !viTitleValue?.trim()}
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
                  key={`title-${activeLang}`}
                  control={form.control}
                  name={`translations.${activeLang}.title`}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>
                        Tiêu đề (
                        {LANGUAGES.find((l) => l.id === activeLang)?.label}){" "}
                        {activeLang === "vi" && (
                          <span className="text-destructive">*</span>
                        )}
                      </FieldLabel>
                      <input
                        {...field}
                        aria-invalid={fieldState.invalid}
                        placeholder={`Nhập tiêu đề bài viết (${activeLang.toUpperCase()})`}
                        className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  key={`content-${activeLang}`}
                  control={form.control}
                  name={`translations.${activeLang}.content`}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>
                        Nội dung (
                        {LANGUAGES.find((l) => l.id === activeLang)?.label}){" "}
                        {activeLang === "vi" && (
                          <span className="text-destructive">*</span>
                        )}
                      </FieldLabel>
                      <RichTextEditor
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Soạn thảo nội dung bài viết, có thể chèn ảnh minh họa trực tiếp..."
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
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

          {/* CỘT PHẢI (4 cột): Phân loại, Đường dẫn & Trạng thái */}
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
                      <FieldLabel>Danh mục bài viết</FieldLabel>
                      <QuickCreateCategoryDialog
                        type="post"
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
                    <FieldLabel>Đường dẫn bài viết (Slug)</FieldLabel>
                    <input
                      {...field}
                      placeholder="VD: bi-quyet-thiet-ke-layout-kho-bai"
                      className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm font-mono text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Tùy chọn. Nếu để trống, hệ thống sẽ tự động tạo slug từ tiêu đề bài viết tiếng Việt.
                    </p>
                  </Field>
                )}
              />
            </section>

            {/* Nhóm 4: Trạng thái hiển thị */}
            <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-3">
              <div className="border-b border-border/60 pb-3">
                <h2 className="text-sm font-black uppercase text-foreground">
                  4. Trạng thái hiển thị
                </h2>
              </div>

              <Controller
                control={form.control}
                name="isPublished"
                render={({ field }) => (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background px-3.5 py-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Hiển thị trên website
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Xuất bản bài viết công khai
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
                        Đưa bài viết ra mục tin tức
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

      {/* Dialog xem trước phóng to ảnh bìa */}
      {thumbnail && (
        <ProductImageDialog
          images={[thumbnail]}
          productName={watchedViTitle?.trim() || "Xem trước ảnh bìa bài viết"}
          tag="Xem trước ảnh"
          description="Xem phóng to ảnh bìa bài viết trước khi lưu."
          isOpen={previewOpen}
          onOpenChange={setPreviewOpen}
          currentIndex={previewIndex}
          onIndexChange={setPreviewIndex}
        />
      )}
    </div>
  );
}
