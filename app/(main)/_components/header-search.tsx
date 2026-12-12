"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import {
  FileText,
  ImageIcon,
  Loader2,
  Package,
  Search,
  X,
} from "lucide-react";

import postApis from "@/apis/post.api";
import productApis from "@/apis/product.api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import PATH from "@/constants/path";
import { useDebounce } from "@/hooks/use-debounce";

const formatPrice = (value: number | null, contactLabel: string) => {
  if (value === null || value === undefined) return contactLabel;
  return `${value.toLocaleString("vi-VN")}đ`;
};

export default function HeaderSearch() {
  const t = useTranslations("Header.search");
  const locale = useLocale();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebounce(query.trim(), 350);

  // Phím tắt Ctrl+K / Cmd+K để mở nhanh ô tìm kiếm
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const enabled = open && debouncedQuery.length > 0;

  const { data: searchResult, isFetching } = useQuery({
    queryKey: ["header-global-search", locale, debouncedQuery],
    queryFn: async () => {
      const [productsRes, postsRes] = await Promise.all([
        productApis.list({
          isActive: true,
          languageId: locale,
          search: debouncedQuery,
        }),
        postApis.list({
          isPublished: true,
          languageId: locale,
          search: debouncedQuery,
        }),
      ]);
      return {
        products: productsRes.payload.data.slice(0, 6),
        posts: postsRes.payload.data.slice(0, 6),
      };
    },
    enabled,
    staleTime: 30 * 1000,
  });

  const products = searchResult?.products ?? [];
  const posts = searchResult?.posts ?? [];
  const hasResults = products.length > 0 || posts.length > 0;

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label={t("triggerAria")}
        title={`${t("title")} (Ctrl+K)`}
        className="size-9 text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer"
      >
        <Search className="size-4.5" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl p-0 gap-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>{t("title")}</DialogTitle>
          </DialogHeader>

          {/* Thanh nhập từ khóa */}
          <div className="relative flex items-center border-b border-border/80 px-4">
            <Search className="size-4.5 text-muted-foreground shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("placeholder")}
              className="w-full bg-transparent px-3 py-4 text-sm sm:text-base text-foreground outline-none placeholder:text-muted-foreground"
            />
            {isFetching ? (
              <Loader2 className="size-4 animate-spin text-primary shrink-0 mr-7" />
            ) : (
              query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t("clearAria")}
                  className="mr-7 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer shrink-0"
                >
                  <X className="size-3.5" />
                </button>
              )
            )}
          </div>

          {/* Kết quả tìm kiếm */}
          <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
            {!debouncedQuery ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {t("hint")}
              </p>
            ) : !isFetching && !hasResults ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {t("empty")}
              </p>
            ) : (
              <>
                {products.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
                      <Package className="size-3.5 text-primary" />
                      <span>{t("products")}</span>
                    </div>
                    <div className="space-y-1">
                      {products.map((prod) => {
                        const name =
                          prod.translations[0]?.name || `#${prod.id}`;
                        const href = `${PATH.PRODUCT}/${PATH.PRODUCT_DETAIL(prod.slug || String(prod.id))}`;
                        return (
                          <Link
                            key={prod.id}
                            href={href}
                            onClick={handleClose}
                            className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted transition-colors"
                          >
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted border border-border/60">
                              {prod.thumbnail ? (
                                <Image
                                  src={prod.thumbnail}
                                  alt={name}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <ImageIcon className="size-4 text-muted-foreground/40" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {name}
                              </p>
                              <p className="text-xs font-bold text-primary">
                                {formatPrice(prod.basePrice, t("contactPrice"))}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {posts.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
                      <FileText className="size-3.5 text-orange-500" />
                      <span>{t("posts")}</span>
                    </div>
                    <div className="space-y-1">
                      {posts.map((post) => {
                        const title =
                          post.translations[0]?.title || `#${post.id}`;
                        const href = `${PATH.ARTICLES}/${PATH.ARTICLE_DETAIL(post.slug || String(post.id))}`;
                        return (
                          <Link
                            key={post.id}
                            href={href}
                            onClick={handleClose}
                            className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted transition-colors"
                          >
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted border border-border/60">
                              {post.thumbnail ? (
                                <Image
                                  src={post.thumbnail}
                                  alt={title}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <ImageIcon className="size-4 text-muted-foreground/40" />
                                </div>
                              )}
                            </div>
                            <p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
                              {title}
                            </p>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
