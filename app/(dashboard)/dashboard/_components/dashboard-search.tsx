"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  ImageIcon,
  Loader2,
  MessageSquareQuote,
  Package,
  Search,
  X,
} from "lucide-react";

import contactApis from "@/apis/contact.api";
import postApis from "@/apis/post.api";
import productApis from "@/apis/product.api";
import PATH from "@/constants/path";
import { useDebounce } from "@/hooks/use-debounce";

const formatPrice = (value: number | null) => {
  if (value === null || value === undefined) return "Liên hệ";
  return `${value.toLocaleString("vi-VN")}đ`;
};

export default function DashboardSearch() {
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const debouncedQuery = useDebounce(query.trim(), 350);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const enabled = open && debouncedQuery.length > 0;

  const { data, isFetching } = useQuery({
    queryKey: ["dashboard-global-search", debouncedQuery],
    queryFn: async () => {
      const [productsRes, postsRes, contactsRes] = await Promise.all([
        productApis.list({ languageId: "vi", search: debouncedQuery }),
        postApis.list({ languageId: "vi", search: debouncedQuery }),
        contactApis.list({ search: debouncedQuery }),
      ]);
      return {
        products: productsRes.payload.data.slice(0, 5),
        posts: postsRes.payload.data.slice(0, 5),
        contacts: contactsRes.payload.data.slice(0, 5),
      };
    },
    enabled,
    staleTime: 20 * 1000,
  });

  const products = data?.products ?? [];
  const posts = data?.posts ?? [];
  const contacts = data?.contacts ?? [];
  const hasResults =
    products.length > 0 || posts.length > 0 || contacts.length > 0;

  const handleSelect = () => {
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative hidden sm:block w-full max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
      <input
        type="text"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        placeholder="Tìm kiếm sản phẩm, bài viết, khách hàng..."
        className="w-full rounded-xl border border-border/80 bg-background pl-9 pr-9 py-2 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
      {isFetching ? (
        <Loader2 className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 animate-spin text-primary" />
      ) : (
        query.length > 0 && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Xóa từ khóa"
            className="absolute right-2 top-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        )
      )}

      {open && debouncedQuery.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-border/80 bg-card p-3 shadow-xl z-50 space-y-4">
          {!isFetching && !hasResults ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              Không tìm thấy kết quả phù hợp cho &quot;{debouncedQuery}&quot;.
            </p>
          ) : (
            <>
              {/* Sản phẩm */}
              {products.length > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    <Package className="size-3.5 text-primary" />
                    <span>Sản phẩm ({products.length})</span>
                  </div>
                  {products.map((item) => {
                    const name = item.translations[0]?.name || `#${item.id}`;
                    return (
                      <Link
                        key={item.id}
                        href={`${PATH.DASHBOARD_PRODUCTS}/${item.id}/edit`}
                        onClick={handleSelect}
                        className="flex items-center gap-2.5 rounded-xl p-2 hover:bg-muted transition-colors"
                      >
                        <div className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
                          {item.thumbnail ? (
                            <Image
                              src={item.thumbnail}
                              alt={name}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ImageIcon className="size-3.5 text-muted-foreground/40" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-foreground">
                            {name}
                          </p>
                          <p className="text-[11px] font-semibold text-primary">
                            {formatPrice(item.basePrice)}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Bài viết */}
              {posts.length > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    <FileText className="size-3.5 text-orange-500" />
                    <span>Bài viết ({posts.length})</span>
                  </div>
                  {posts.map((item) => {
                    const title = item.translations[0]?.title || `#${item.id}`;
                    return (
                      <Link
                        key={item.id}
                        href={`${PATH.DASHBOARD_POSTS}/${item.id}/edit`}
                        onClick={handleSelect}
                        className="flex items-center gap-2.5 rounded-xl p-2 hover:bg-muted transition-colors"
                      >
                        <div className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
                          {item.thumbnail ? (
                            <Image
                              src={item.thumbnail}
                              alt={title}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ImageIcon className="size-3.5 text-muted-foreground/40" />
                            </div>
                          )}
                        </div>
                        <p className="min-w-0 flex-1 truncate text-xs font-bold text-foreground">
                          {title}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Khách hàng liên hệ */}
              {contacts.length > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    <MessageSquareQuote className="size-3.5 text-emerald-500" />
                    <span>Khách hàng liên hệ ({contacts.length})</span>
                  </div>
                  {contacts.map((c) => (
                    <Link
                      key={c.id}
                      href={PATH.DASHBOARD_QUOTES}
                      onClick={handleSelect}
                      className="flex items-center justify-between gap-2 rounded-xl p-2 hover:bg-muted transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-foreground">
                          {c.fullName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {c.phone}
                          {c.email ? ` · ${c.email}` : ""}
                        </p>
                      </div>
                      {!c.isRead && (
                        <span className="size-2 rounded-full bg-primary shrink-0" />
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
