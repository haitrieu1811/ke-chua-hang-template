"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Ban,
  Cake,
  Check,
  Flag,
  Flower2,
  Loader2,
  Moon,
  Snowflake,
  Sparkles,
  Star,
} from "lucide-react";

import siteSettingApis from "@/apis/site-setting.api";
import { toast } from "@/components/ui/toast";
import { DecorMode } from "@/constants/decor";
import { cn } from "@/lib/utils";

const DECOR_OPTIONS = [
  {
    mode: DecorMode.NONE,
    title: "Tắt trang trí",
    desc: "Hiển thị giao diện website mặc định, không có hiệu ứng lễ hội.",
    icon: Ban,
    accent: "bg-muted text-muted-foreground",
    activeRing: "border-foreground/50 bg-muted/40",
  },
  {
    mode: DecorMode.CHRISTMAS,
    title: "Giáng Sinh (Noel)",
    desc: "Tuyết rơi, dây đèn Noel, Ông già Noel & Tuần lộc, nhạc Giáng Sinh.",
    icon: Snowflake,
    accent: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    activeRing: "border-sky-500 bg-sky-500/5 ring-1 ring-sky-500/30",
  },
  {
    mode: DecorMode.TET,
    title: "Tết Nguyên Đán",
    desc: "Cành mai đào, câu đối đỏ, hoa 5 cánh bay theo gió xuân & nhạc Happy New Year.",
    icon: Flower2,
    accent: "bg-amber-500/15 text-red-600 dark:text-amber-400",
    activeRing: "border-amber-500 bg-amber-500/5 ring-1 ring-amber-500/30",
  },
  {
    mode: DecorMode.REUNIFICATION_30_4,
    title: "Giải phóng miền Nam 30/4",
    desc: "Cờ Tổ quốc & Cờ Giải phóng, sao vàng & hoa phượng đỏ, giai điệu ngày đại thắng.",
    icon: Star,
    accent: "bg-red-500/15 text-red-600 dark:text-yellow-400",
    activeRing: "border-red-500 bg-red-500/5 ring-1 ring-red-500/30",
  },
  {
    mode: DecorMode.MID_AUTUMN,
    title: "Tết Trung Thu",
    desc: "Trăng rằm vàng, đèn ông sao 5 cánh, đèn trời bay lên & nhạc Rước đèn tháng Tám.",
    icon: Moon,
    accent: "bg-indigo-500/15 text-indigo-600 dark:text-amber-300",
    activeRing: "border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500/30",
  },
  {
    mode: DecorMode.NATIONAL_DAY_2_9,
    title: "Quốc khánh 2/9",
    desc: "Cờ Tổ quốc 2 góc, Lăng Bác, Bản Tuyên ngôn Độc lập, sao vàng rơi & Quốc ca.",
    icon: Flag,
    accent: "bg-red-600/15 text-red-700 dark:text-red-400",
    activeRing: "border-red-600 bg-red-600/5 ring-1 ring-red-600/30",
  },
  {
    mode: DecorMode.KIM_PHU_BIRTHDAY,
    title: "Sinh nhật Kim Phú",
    desc: "Bóng bay, bánh kem, pháo giấy confetti rực rỡ & giai điệu Happy Birthday.",
    icon: Cake,
    accent: "bg-rose-500/15 text-rose-600 dark:text-amber-300",
    activeRing: "border-rose-500 bg-rose-500/5 ring-1 ring-rose-500/30",
  },
] as const;

export default function DecorSettings() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-site-settings"],
    queryFn: () => siteSettingApis.get(),
    staleTime: 30 * 1000,
  });

  const currentMode = data?.payload?.decorMode ?? DecorMode.NONE;
  const showDecorInDashboard = data?.payload?.showDecorInDashboard ?? false;

  const updateMutation = useMutation({
    mutationFn: (body: { decorMode?: DecorMode; showDecorInDashboard?: boolean }) =>
      siteSettingApis.updateDecorMode(body),
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-site-settings"] });
      queryClient.invalidateQueries({ queryKey: ["public-site-settings"] });
      if (variables.showDecorInDashboard !== undefined && variables.decorMode === undefined) {
        toast.add({
          title: res.payload.showDecorInDashboard
            ? "Đã bật hiển thị trang trí trên trang Dashboard"
            : "Đã tắt hiển thị trang trí trên trang Dashboard",
          type: "success",
        });
        return;
      }
      const label =
        DECOR_OPTIONS.find((o) => o.mode === res.payload.decorMode)?.title ??
        res.payload.decorMode;
      toast.add({
        title: `Đã chuyển chế độ trang trí: ${label}`,
        type: "success",
      });
    },
    onError: () => {
      toast.add({
        title: "Cập nhật chế độ trang trí thất bại",
        type: "error",
      });
    },
  });

  return (
    <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-5">
      <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles className="size-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black uppercase text-foreground">
              Trang trí website theo lễ hội
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Chủ động bật/tắt hiệu ứng trang trí cho toàn bộ website (chỉ kích
              hoạt 1 chế độ tại một thời điểm).
            </p>
          </div>
        </div>
        {updateMutation.isPending && (
          <Loader2 className="size-4 animate-spin text-primary shrink-0 mt-1" />
        )}
      </div>

      {/* Tùy chọn hiển thị cả trên trang Dashboard */}
      {!isLoading && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border/80 bg-muted/30 px-4 py-3.5">
          <div>
            <p className="text-sm font-bold text-foreground">
              Hiển thị trên trang Dashboard
            </p>
            <p className="text-xs text-muted-foreground">
              Bật nếu muốn hiển thị hiệu ứng và trang trí lễ hội ngay trong trang quản trị Dashboard.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showDecorInDashboard}
            disabled={updateMutation.isPending}
            onClick={() =>
              updateMutation.mutate({
                showDecorInDashboard: !showDecorInDashboard,
              })
            }
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-60",
              showDecorInDashboard ? "bg-primary" : "bg-muted-foreground/30",
            )}
          >
            <span
              className={cn(
                "inline-block size-5 transform rounded-full bg-white shadow transition-transform",
                showDecorInDashboard ? "translate-x-5.5" : "translate-x-0.5",
              )}
            />
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" />
          <span>Đang tải cấu hình trang trí...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {DECOR_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = currentMode === opt.mode;
            return (
              <button
                key={opt.mode}
                type="button"
                disabled={updateMutation.isPending}
                onClick={() => {
                  if (!active) updateMutation.mutate({ decorMode: opt.mode });
                }}
                className={cn(
                  "relative flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer disabled:opacity-60",
                  active
                    ? opt.activeRing
                    : "border-border/80 bg-background hover:border-primary/40 hover:bg-muted/30",
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div
                    className={cn(
                      "flex size-10 items-center justify-center rounded-xl",
                      opt.accent,
                    )}
                  >
                    <Icon className="size-5" />
                  </div>
                  {active && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-primary-foreground">
                      <Check className="size-3" />
                      <span>Đang bật</span>
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-sm font-bold text-foreground">
                    {opt.title}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    {opt.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
