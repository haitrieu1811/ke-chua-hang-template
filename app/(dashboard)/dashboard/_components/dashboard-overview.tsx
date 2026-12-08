"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  ImageIcon,
  Layers,
  Loader2,
  Server,
} from "lucide-react";
import bannerApis, { type BannerItem } from "@/apis/banner.api";
import PATH from "@/constants/path";

const PAGE_LABELS: Record<string, string> = {
  "gioi-thieu": "Trang Giới thiệu",
  "giai-phap": "Trang Giải pháp",
  "san-pham": "Trang Sản phẩm",
  "tin-tuc": "Trang Tin tức",
  "lien-he": "Trang Liên hệ",
};

export default function DashboardOverview() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["banners"],
    queryFn: () => bannerApis.list(),
  });

  const banners: BannerItem[] = data?.payload?.data ?? [];
  const heroBanners = banners.filter((b) => b.type === "HERO");
  const activeHeroes = heroBanners.filter((b) => b.isActive);
  const pageBanners = banners.filter((b) => b.type === "PAGE");
  const activePages = pageBanners.filter((b) => b.isActive);

  const kpiCards = [
    {
      title: "Hero Carousel (Trang chủ)",
      value: isLoading ? "—" : `${activeHeroes.length}/${heroBanners.length}`,
      desc: "Slide đang bật / tổng slide",
      icon: Layers,
      accent: "bg-primary/10 text-primary",
    },
    {
      title: "Banner trang con",
      value: isLoading ? "—" : `${activePages.length}/5`,
      desc: `${pageBanners.length} trang đã tải ảnh`,
      icon: ImageIcon,
      accent: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    },
    {
      title: "Tổng bản ghi Banner",
      value: isLoading ? "—" : String(banners.length),
      desc: "Lưu trữ trong cơ sở dữ liệu",
      icon: CheckCircle2,
      accent: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Kết nối API Server",
      value: isLoading ? "..." : isError ? "Lỗi" : "Hoạt động",
      desc: isError ? "Không thể kết nối backend" : "Đồng bộ dữ liệu thời gian thực",
      icon: Server,
      accent: isError
        ? "bg-destructive/10 text-destructive"
        : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            Tổng quan hệ thống
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Dữ liệu trực tiếp từ cơ sở dữ liệu quản trị website Kệ Kim Phú.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={PATH.HOME}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card px-4 py-2.5 text-sm font-bold text-foreground hover:border-primary/40 hover:bg-muted transition-colors"
          >
            <ExternalLink className="size-4 text-orange-500" />
            <span>Xem website</span>
          </Link>
          <Link
            href={PATH.DASHBOARD_BANNER}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
          >
            <ImageIcon className="size-4" />
            <span>Quản lý Banner & Hero</span>
          </Link>
        </div>
      </div>

      {/* 4 Thẻ KPI thật từ API */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-muted-foreground">
                  {card.title}
                </span>
                <div
                  className={`flex size-10 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="size-5" />
                </div>
              </div>
              <div className="mt-3 text-3xl font-black tracking-tight text-foreground">
                {card.value}
              </div>
              <p className="mt-1.5 text-xs font-medium text-muted-foreground">
                {card.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Bảng danh sách Banner & Hero đang lưu trong DB */}
      <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
          <div>
            <h2 className="text-base font-black text-foreground uppercase">
              Danh sách Banner & Hero hiện tại
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Dữ liệu lấy trực tiếp từ API <code className="font-mono">GET /banners</code>
            </p>
          </div>
          <Link
            href={PATH.DASHBOARD_BANNER}
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <span>Chỉnh sửa</span>
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            <span>Đang tải dữ liệu từ máy chủ...</span>
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-sm font-medium text-destructive">
            Không thể tải dữ liệu từ máy chủ. Vui lòng kiểm tra server backend.
          </div>
        ) : banners.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-foreground">
              Chưa có banner nào trong cơ sở dữ liệu
            </p>
            <Link
              href={PATH.DASHBOARD_BANNER}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <span>Tải ảnh banner ngay</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/60 bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-bold">Ảnh xem trước</th>
                  <th className="px-5 py-3 font-bold">Loại</th>
                  <th className="px-5 py-3 font-bold">Vị trí / Tiêu đề</th>
                  <th className="px-5 py-3 font-bold text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {banners.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="relative h-12 w-20 overflow-hidden rounded-lg border border-border/60 bg-white">
                        <Image
                          src={item.imageUrl}
                          alt={item.title || "Banner"}
                          fill
                          sizes="80px"
                          className="object-contain"
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-bold ${
                          item.type === "HERO"
                            ? "bg-primary/10 text-primary"
                            : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        }`}
                      >
                        {item.type === "HERO" ? "Hero Carousel" : "Banner trang"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-bold text-foreground">
                        {item.type === "PAGE" && item.pageKey
                          ? PAGE_LABELS[item.pageKey] ?? item.pageKey
                          : item.title || `Slide #${item.sortOrder + 1}`}
                      </div>
                      <div className="text-xs text-muted-foreground truncate max-w-xs">
                        {item.imageUrl}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          item.isActive
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : "bg-muted text-muted-foreground"
                        }`}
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
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
