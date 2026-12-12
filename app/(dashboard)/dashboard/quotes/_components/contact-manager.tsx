"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCheck,
  Clock,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  Phone,
  Search,
  Trash2,
  X,
} from "lucide-react";

import contactApis, { type ContactRequestItem } from "@/apis/contact.api";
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
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { toast } from "@/components/ui/toast";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";

const PRODUCT_LABELS: Record<string, string> = {
  "ke-selective": "Kệ Selective",
  "ke-trung-tai": "Kệ Trung Tải",
  "ke-v-lo": "Kệ V Lỗ",
  "chua-xac-dinh": "Cần tư vấn thêm",
};

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  return `${hh}:${mm} · ${dd}/${mo}/${d.getFullYear()}`;
};

export default function ContactManager() {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [filterMode, setFilterMode] = React.useState<"all" | "unread">("all");
  const [deleteTarget, setDeleteTarget] =
    React.useState<ContactRequestItem | null>(null);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["dashboard-contacts", filterMode, debouncedSearch],
    queryFn: () =>
      contactApis.list({
        isRead: filterMode === "unread" ? false : undefined,
        search: debouncedSearch.trim() || undefined,
      }),
    staleTime: 15 * 1000,
  });

  const contacts = data?.payload?.data ?? [];
  const unreadCount = data?.payload?.unreadCount ?? 0;

  const invalidateContacts = () => {
    queryClient.invalidateQueries({ queryKey: ["dashboard-contacts"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-contacts-notif"] });
  };

  const toggleReadMutation = useMutation({
    mutationFn: (item: ContactRequestItem) =>
      contactApis.updateReadStatus(item.id, !item.isRead),
    onSuccess: () => {
      invalidateContacts();
    },
    onError: () => {
      toast.add({ title: "Cập nhật trạng thái thất bại", type: "error" });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => contactApis.markAllRead(),
    onSuccess: () => {
      invalidateContacts();
      toast.add({
        title: "Đã đánh dấu tất cả liên hệ là đã đọc",
        type: "success",
      });
    },
    onError: () => {
      toast.add({ title: "Thao tác thất bại", type: "error" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => contactApis.delete(id),
    onSuccess: () => {
      invalidateContacts();
      setDeleteTarget(null);
      toast.add({ title: "Đã xóa yêu cầu liên hệ", type: "success" });
    },
    onError: () => {
      toast.add({ title: "Xóa yêu cầu liên hệ thất bại", type: "error" });
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            Yêu cầu liên hệ &amp; báo giá
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quản lý thông tin khách hàng gửi từ trang Liên hệ ({unreadCount} chưa đọc).
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-bold text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-60 transition-colors cursor-pointer"
          >
            {markAllReadMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CheckCheck className="size-4" />
            )}
            <span>Đánh dấu tất cả đã đọc</span>
          </button>
        )}
      </div>

      {/* Bộ lọc & Tìm kiếm */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border/80 bg-card p-1">
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
              filterMode === "all"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Tất cả
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("unread")}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
              filterMode === "unread"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Chưa đọc ({unreadCount})
          </button>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, số điện thoại, email..."
            className="w-full rounded-xl border border-border/80 bg-card pl-10 pr-10 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {isFetching ? (
            <Loader2 className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 animate-spin text-primary" />
          ) : (
            search.length > 0 && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Xóa từ khóa"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )
          )}
        </div>
      </div>

      {/* Danh sách liên hệ */}
      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            <span>Đang tải danh sách liên hệ...</span>
          </div>
        ) : contacts.length === 0 ? (
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Inbox />
              </EmptyMedia>
              <EmptyTitle>Chưa có yêu cầu liên hệ nào</EmptyTitle>
              <EmptyDescription>
                Thông tin khách hàng gửi từ trang Liên hệ sẽ hiển thị tại đây.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="divide-y divide-border/60">
            {contacts.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between transition-colors",
                  !item.isRead ? "bg-primary/5" : "hover:bg-muted/30",
                )}
              >
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {!item.isRead && (
                      <span className="size-2.5 rounded-full bg-primary shrink-0" />
                    )}
                    <h3 className="text-base font-bold text-foreground">
                      {item.fullName}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3.5" />
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <a
                      href={`tel:${item.phone}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                    >
                      <Phone className="size-3.5" />
                      <span>{item.phone}</span>
                    </a>
                    {item.email && (
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground hover:underline"
                      >
                        <Mail className="size-3.5" />
                        <span>{item.email}</span>
                      </a>
                    )}
                  </div>

                  {item.interestedProducts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {item.interestedProducts.map((prodId) => (
                        <span
                          key={prodId}
                          className="rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
                        >
                          {PRODUCT_LABELS[prodId] || prodId}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.note && (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleReadMutation.mutate(item)}
                    disabled={toggleReadMutation.isPending}
                    title={item.isRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer",
                      item.isRead
                        ? "border-border/80 bg-background text-muted-foreground hover:text-foreground"
                        : "border-primary/30 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground",
                    )}
                  >
                    {item.isRead ? (
                      <>
                        <MailOpen className="size-3.5" />
                        <span>Đã đọc</span>
                      </>
                    ) : (
                      <>
                        <Mail className="size-3.5" />
                        <span>Đánh dấu đã đọc</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label="Xóa liên hệ"
                    className="inline-flex size-9 items-center justify-center rounded-xl border border-border/80 bg-background text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AlertDialog xác nhận xóa */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold">
              Xác nhận xóa yêu cầu liên hệ
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Bạn có chắc chắn muốn xóa yêu cầu liên hệ của{" "}
              <strong className="text-foreground">
                {deleteTarget?.fullName}
              </strong>
              ? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-sm font-semibold">
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-white hover:bg-destructive/90 text-sm font-bold"
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
