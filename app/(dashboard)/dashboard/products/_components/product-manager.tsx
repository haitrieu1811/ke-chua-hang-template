"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ExternalLink,
  Eye,
  EyeOff,
  ImageIcon,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { productCategoryApis } from "@/apis/category.api";
import productApis, { type ProductItem } from "@/apis/product.api";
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
import { toast } from "@/components/ui/toast";
import PATH from "@/constants/path";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";

const formatVnd = (value: number | null) => {
  if (value === null || value === undefined) return "Liên hệ";
  return `${value.toLocaleString("vi-VN")}đ`;
};

export default function ProductManager() {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [deletingItem, setDeletingItem] = React.useState<{
    id: number;
    name: string;
  } | null>(null);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["products", debouncedSearch],
    queryFn: () =>
      productApis.list({ search: debouncedSearch.trim() || undefined }),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["product-categories-select"],
    queryFn: () => productCategoryApis.list({ languageId: "vi" }),
  });

  const products = data?.payload?.data ?? [];
  const categories = categoriesData?.payload?.data ?? [];

  const categoryMap = React.useMemo(
    () =>
      new Map(
        categories.map((c) => [c.id, c.translations[0]?.name || c.slug]),
      ),
    [categories],
  );

  const deleteMutation = useMutation({
    mutationFn: (id: number) => productApis.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setDeletingItem(null);
      toast.add({ title: "Xóa sản phẩm thành công", type: "success" });
    },
    onError: () => {
      toast.add({ title: "Xóa sản phẩm thất bại", type: "error" });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (item: ProductItem) =>
      productApis.update(item.id, { isActive: !item.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            Quản lý Sản phẩm
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Thêm, sửa, xóa sản phẩm kệ chứa hàng đa ngôn ngữ (VI / EN / ZH).
          </p>
        </div>

        <Link
          href={`${PATH.DASHBOARD_PRODUCTS}/create`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
        >
          <Plus className="size-4" />
          <span>Thêm sản phẩm</span>
        </Link>
      </div>

      {/* Thanh tìm kiếm */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-4 shadow-2xs">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên sản phẩm..."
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
          <span>Tổng: {products.length} sản phẩm</span>
        </div>
      </div>

      {/* Bảng sản phẩm */}
      <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            <span>Đang tải danh sách sản phẩm...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <Package className="size-10 text-muted-foreground/40" />
            <div>
              <p className="text-sm font-bold text-foreground">
                Chưa có sản phẩm nào
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Nhấn &quot;Thêm sản phẩm&quot; để tạo sản phẩm đầu tiên.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/60 bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-bold">Sản phẩm</th>
                  <th className="px-5 py-3 font-bold">Danh mục</th>
                  <th className="px-5 py-3 font-bold">Giá bán / Gốc</th>
                  <th className="px-5 py-3 font-bold text-center">Trạng thái</th>
                  <th className="px-5 py-3 font-bold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {products.map((item) => {
                  const viTr = item.translations.find((t) => t.languageId === "vi");
                  const primaryName =
                    viTr?.name || item.translations[0]?.name || `#${item.id}`;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`${PATH.DASHBOARD_PRODUCTS}/${item.id}/edit`}
                            className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted flex items-center justify-center hover:border-primary/50 transition-colors"
                          >
                            {item.thumbnail ? (
                              <Image
                                src={item.thumbnail}
                                alt={primaryName}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            ) : (
                              <ImageIcon className="size-5 text-muted-foreground/40" />
                            )}
                          </Link>
                          <div className="min-w-0">
                            <Link
                              href={`${PATH.DASHBOARD_PRODUCTS}/${item.id}/edit`}
                              className="block font-bold text-foreground truncate hover:text-primary transition-colors"
                            >
                              {primaryName}
                            </Link>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.translations.map((tr) => (
                                <span
                                  key={tr.id}
                                  className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary"
                                >
                                  {tr.languageId}
                                </span>
                              ))}
                              {item.showOnHome && (
                                <span className="rounded bg-orange-500/10 px-1.5 py-0.5 text-[10px] font-bold text-orange-600 dark:text-orange-400">
                                  Trang chủ
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-muted-foreground">
                        {item.categoryId
                          ? categoryMap.get(item.categoryId) ?? `#${item.categoryId}`
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="font-bold text-foreground">
                          {formatVnd(item.basePrice)}
                        </div>
                        {item.virtualPrice !== null && (
                          <div className="text-xs text-muted-foreground line-through">
                            {formatVnd(item.virtualPrice)}
                          </div>
                        )}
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
                              <span>Đang hiện</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="size-3" />
                              <span>Đang ẩn</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {item.slug && (
                            <Link
                              href={`${PATH.PRODUCT}/${PATH.PRODUCT_DETAIL(item.slug)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Xem trên website"
                              aria-label="Xem sản phẩm trên website"
                              className="inline-flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:text-orange-500 hover:border-orange-500/40 transition-colors"
                            >
                              <ExternalLink className="size-3.5" />
                            </Link>
                          )}
                          <Link
                            href={`${PATH.DASHBOARD_PRODUCTS}/${item.id}/edit`}
                            aria-label="Sửa sản phẩm"
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
                          >
                            <Pencil className="size-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setDeletingItem({ id: item.id, name: primaryName })
                            }
                            aria-label="Xóa sản phẩm"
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

      {/* AlertDialog xác nhận xóa */}
      <AlertDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg sm:text-xl font-bold">
              Xác nhận xóa sản phẩm
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm sm:text-base leading-relaxed">
              Bạn có chắc chắn muốn xóa sản phẩm{" "}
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
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa sản phẩm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
