"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  EyeOff,
  FolderTree,
  Languages,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

import {
  type CategoryItem,
  type CreateCategoryBodyType,
  postCategoryApis,
  productCategoryApis,
} from "@/apis/category.api";
import FilterTabs from "@/components/filter-tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useDebounce } from "@/hooks/use-debounce";
import { HttpError } from "@/lib/http";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { id: "vi", label: "Tiếng Việt" },
  { id: "en", label: "English" },
  { id: "zh", label: "中文" },
] as const;

type LangCode = (typeof LANGUAGES)[number]["id"];

type TranslationDraft = Record<LangCode, { name: string; description: string }>;

const EMPTY_TRANSLATIONS = (): TranslationDraft => ({
  vi: { name: "", description: "" },
  en: { name: "", description: "" },
  zh: { name: "", description: "" },
});

const toSlug = (str: string) =>
  str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

type CategoryManagerProps = {
  kind: "product" | "post";
  title: string;
  subtitle: string;
};

export default function CategoryManager({
  kind,
  title,
  subtitle,
}: CategoryManagerProps) {
  const api = kind === "product" ? productCategoryApis : postCategoryApis;
  const queryKey =
    kind === "product" ? "product-categories" : "post-categories";

  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<CategoryItem | null>(
    null,
  );
  const [deletingItem, setDeletingItem] = React.useState<{
    id: number;
    name: string;
  } | null>(null);
  const [activeLang, setActiveLang] = React.useState<LangCode>("vi");

  const [slug, setSlug] = React.useState("");
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [sortOrder, setSortOrder] = React.useState(0);
  const [isActive, setIsActive] = React.useState(true);
  const [translations, setTranslations] =
    React.useState<TranslationDraft>(EMPTY_TRANSLATIONS);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [translating, setTranslating] = React.useState(false);

  const requestAutoTranslate = async (
    viName: string,
    viDesc: string,
  ): Promise<{
    en: { name: string; description: string };
    zh: { name: string; description: string };
  } | null> => {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: viName, description: viDesc }),
    });
    if (!res.ok) return null;
    return res.json();
  };

  const handleAutoTranslate = async () => {
    const viName = translations.vi.name.trim();
    const viDesc = translations.vi.description.trim();
    if (!viName) {
      setFormError("Vui lòng nhập Tên danh mục bằng Tiếng Việt trước khi dịch.");
      setActiveLang("vi");
      return;
    }

    setFormError(null);
    setTranslating(true);
    try {
      const translated = await requestAutoTranslate(viName, viDesc);
      if (!translated) {
        toast.add({
          title: "Dịch tự động thất bại",
          description: "Vui lòng thử lại hoặc nhập thủ công.",
          type: "error",
        });
        return;
      }

      setTranslations((prev) => ({
        ...prev,
        en: {
          name: translated.en.name || prev.en.name,
          description: translated.en.description || prev.en.description,
        },
        zh: {
          name: translated.zh.name || prev.zh.name,
          description: translated.zh.description || prev.zh.description,
        },
      }));

      toast.add({
        title: "Đã tự động dịch sang Tiếng Anh & Tiếng Trung",
        type: "success",
      });
    } catch {
      toast.add({
        title: "Dịch tự động thất bại",
        description: "Không thể kết nối dịch vụ dịch lúc này.",
        type: "error",
      });
    } finally {
      setTranslating(false);
    }
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [queryKey, debouncedSearch],
    queryFn: () => api.list({ search: debouncedSearch.trim() || undefined }),
  });

  const categories = data?.payload?.data ?? [];

  const openCreateDialog = () => {
    setEditingItem(null);
    setSlug("");
    setSlugTouched(false);
    setSortOrder(categories.length);
    setIsActive(true);
    setTranslations(EMPTY_TRANSLATIONS());
    setActiveLang("vi");
    setFormError(null);
    setDialogOpen(true);
  };

  const openEditDialog = (item: CategoryItem) => {
    setEditingItem(item);
    setSlug(item.slug);
    setSlugTouched(true);
    setSortOrder(item.sortOrder);
    setIsActive(item.isActive);

    const draft = EMPTY_TRANSLATIONS();
    for (const tr of item.translations) {
      if (tr.languageId === "vi" || tr.languageId === "en" || tr.languageId === "zh") {
        draft[tr.languageId] = {
          name: tr.name,
          description: tr.description ?? "",
        };
      }
    }
    setTranslations(draft);
    setActiveLang("vi");
    setFormError(null);
    setDialogOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async (body: CreateCategoryBodyType) => {
      if (editingItem) {
        return api.update(editingItem.id, body);
      }
      return api.create(body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      setDialogOpen(false);
      toast.add({
        title: editingItem
          ? "Cập nhật danh mục thành công"
          : "Tạo danh mục mới thành công",
        type: "success",
      });
    },
    onError: (error) => {
      if (error instanceof HttpError) {
        const msg = Array.isArray(error.payload?.message)
          ? error.payload.message.map((m: { message: string }) => m.message).join(", ")
          : error.payload?.message || "Lưu danh mục thất bại";
        setFormError(msg);
      } else {
        setFormError("Không thể kết nối máy chủ");
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      setDeletingItem(null);
      toast.add({
        title: "Xóa danh mục thành công",
        type: "success",
      });
    },
    onError: () => {
      toast.add({
        title: "Xóa danh mục thất bại",
        type: "error",
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (item: CategoryItem) =>
      api.update(item.id, { isActive: !item.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    let workingTranslations = translations;
    const viName = translations.vi.name.trim();
    const viDesc = translations.vi.description.trim();

    // Nếu đã nhập tiếng Việt nhưng để trống EN hoặc ZH -> tự động dịch trước khi lưu
    if (
      viName &&
      (!translations.en.name.trim() || !translations.zh.name.trim())
    ) {
      setTranslating(true);
      try {
        const translated = await requestAutoTranslate(viName, viDesc);
        if (translated) {
          workingTranslations = {
            ...translations,
            en: {
              name: translations.en.name.trim() || translated.en.name,
              description:
                translations.en.description.trim() || translated.en.description,
            },
            zh: {
              name: translations.zh.name.trim() || translated.zh.name,
              description:
                translations.zh.description.trim() || translated.zh.description,
            },
          };
          setTranslations(workingTranslations);
        }
      } catch {
        // Nếu dịch lỗi vẫn cho lưu các ngôn ngữ đã nhập
      } finally {
        setTranslating(false);
      }
    }

    const validTranslations = LANGUAGES.filter(
      (lang) => workingTranslations[lang.id].name.trim().length > 0,
    ).map((lang) => ({
      languageId: lang.id,
      name: workingTranslations[lang.id].name.trim(),
      description: workingTranslations[lang.id].description.trim() || null,
    }));

    if (validTranslations.length === 0) {
      setFormError("Vui lòng nhập tên danh mục cho ít nhất 1 ngôn ngữ.");
      return;
    }

    const finalSlug = slug.trim() || toSlug(validTranslations[0].name);
    if (!finalSlug) {
      setFormError("Vui lòng nhập slug hợp lệ.");
      return;
    }

    saveMutation.mutate({
      slug: finalSlug,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      isActive,
      translations: validTranslations,
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            {title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={openCreateDialog}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Thêm danh mục</span>
        </button>
      </div>

      {/* Thanh tìm kiếm */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-4 shadow-2xs">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc slug..."
            className="w-full rounded-xl border border-border/80 bg-background pl-10 pr-10 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {isFetching ? (
            <Loader2 className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 animate-spin text-primary" />
          ) : (
            search.length > 0 && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )
          )}
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground shrink-0">
          {isFetching && !isLoading && (
            <span className="inline-flex items-center gap-1.5 text-primary">
              <Loader2 className="size-3.5 animate-spin" />
              <span>Đang tải...</span>
            </span>
          )}
          <span>Tổng: {categories.length} danh mục</span>
        </div>
      </div>

      {/* Bảng danh mục */}
      <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            <span>Đang tải danh mục...</span>
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <FolderTree className="size-10 text-muted-foreground/40" />
            <div>
              <p className="text-sm font-bold text-foreground">
                Chưa có danh mục nào
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Nhấn &quot;Thêm danh mục&quot; để tạo danh mục đa ngôn ngữ đầu tiên.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/60 bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-bold">Tên danh mục (Đa ngôn ngữ)</th>
                  <th className="px-5 py-3 font-bold">Slug</th>
                  <th className="px-5 py-3 font-bold text-center">Thứ tự</th>
                  <th className="px-5 py-3 font-bold text-center">Trạng thái</th>
                  <th className="px-5 py-3 font-bold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {categories.map((item) => {
                  const viTr = item.translations.find((t) => t.languageId === "vi");
                  const primaryName =
                    viTr?.name || item.translations[0]?.name || item.slug;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-foreground">
                          {primaryName}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {item.translations.map((tr) => (
                            <span
                              key={tr.id}
                              className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                            >
                              <strong className="uppercase text-primary">
                                {tr.languageId}:
                              </strong>
                              <span>{tr.name}</span>
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">
                        {item.slug}
                      </td>
                      <td className="px-5 py-3.5 text-center font-bold text-foreground">
                        {item.sortOrder}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleActiveMutation.mutate(item)}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer",
                            item.isActive
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          {item.isActive ? (
                            <>
                              <Eye className="size-3" />
                              <span>Đang bật</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="size-3" />
                              <span>Đang tắt</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditDialog(item)}
                            aria-label="Sửa danh mục"
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors cursor-pointer"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeletingItem({ id: item.id, name: primaryName })
                            }
                            aria-label="Xóa danh mục"
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 text-destructive hover:bg-destructive hover:text-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Dialog Thêm / Sửa danh mục đa ngôn ngữ */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-black uppercase">
              {editingItem ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
            </DialogTitle>
            <DialogDescription>
              Nhập tên và mô tả cho từng ngôn ngữ (Tiếng Việt, English, 中文).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-2 space-y-5">
            {formError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive">
                {formError}
              </div>
            )}

            {/* Tabs ngôn ngữ + Nút tự động dịch */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <FilterTabs
                value={activeLang}
                onChange={setActiveLang}
                items={LANGUAGES.map((lang) => ({
                  value: lang.id,
                  label: lang.label,
                }))}
              />

              <button
                type="button"
                onClick={handleAutoTranslate}
                disabled={translating || !translations.vi.name.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-50 transition-colors cursor-pointer"
              >
                {translating ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Languages className="size-3.5" />
                )}
                <span>{translating ? "Đang dịch..." : "Tự động dịch EN & ZH"}</span>
              </button>
            </div>

            {/* Nội dung theo ngôn ngữ đang chọn */}
            <div className="space-y-4 rounded-2xl border border-border/80 bg-muted/20 p-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Tên danh mục ({LANGUAGES.find((l) => l.id === activeLang)?.label}){" "}
                  {activeLang === "vi" && <span className="text-destructive">*</span>}
                </label>
                <input
                  type="text"
                  value={translations[activeLang].name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTranslations((prev) => ({
                      ...prev,
                      [activeLang]: { ...prev[activeLang], name: val },
                    }));
                    if (activeLang === "vi" && !slugTouched) {
                      setSlug(toSlug(val));
                    }
                  }}
                  placeholder={`Nhập tên danh mục (${activeLang.toUpperCase()})`}
                  className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Mô tả ({LANGUAGES.find((l) => l.id === activeLang)?.label})
                </label>
                <textarea
                  rows={3}
                  value={translations[activeLang].description}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTranslations((prev) => ({
                      ...prev,
                      [activeLang]: { ...prev[activeLang], description: val },
                    }));
                  }}
                  placeholder="Mô tả ngắn (không bắt buộc)"
                  className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>

              <p className="flex items-start gap-1.5 text-xs text-muted-foreground leading-relaxed">
                <Sparkles className="size-3.5 text-orange-500 shrink-0 mt-0.5" />
                <span>
                  Bạn chỉ cần nhập <strong>Tiếng Việt</strong> — không bắt buộc nhập cả 3 ngôn ngữ. Hệ thống sẽ tự động dịch sang <strong>Tiếng Anh</strong> &amp; <strong>Tiếng Trung</strong> khi bạn bấm <em>Tự động dịch</em> hoặc khi bấm lưu.
                </span>
              </p>
            </div>

            {/* Cấu hình chung: Slug, Thứ tự, Trạng thái */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Slug <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="vd: ke-cong-nghiep"
                  className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm font-mono text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-1.5">
                  Thứ tự hiển thị
                </label>
                <input
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="size-4 accent-primary rounded cursor-pointer"
              />
              <span>Hiển thị danh mục trên website</span>
            </label>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/60">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="rounded-xl border border-border/80 bg-background px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending || translating}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {(saveMutation.isPending || translating) && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                <span>
                  {translating
                    ? "Đang dịch..."
                    : editingItem
                      ? "Lưu thay đổi"
                      : "Tạo danh mục"}
                </span>
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* AlertDialog xác nhận xóa danh mục */}
      <AlertDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg sm:text-xl font-bold">
              Xác nhận xóa danh mục
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm sm:text-base leading-relaxed">
              Bạn có chắc chắn muốn xóa danh mục{" "}
              <strong className="text-foreground">
                &quot;{deletingItem?.name}&quot;
              </strong>
              ? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleteMutation.isPending}
              className="text-sm sm:text-base"
            >
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              className="text-sm sm:text-base"
              onClick={(e) => {
                e.preventDefault();
                if (deletingItem) {
                  deleteMutation.mutate(deletingItem.id);
                }
              }}
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa danh mục"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
