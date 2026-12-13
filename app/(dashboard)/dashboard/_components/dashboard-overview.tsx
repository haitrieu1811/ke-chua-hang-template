"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BarChart3,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  ImageIcon,
  Layers,
  Loader2,
  Mail,
  MessageSquareQuote,
  Package,
  Phone,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

import analyticsApis from "@/apis/analytics.api";
import bannerApis from "@/apis/banner.api";
import { postCategoryApis, productCategoryApis } from "@/apis/category.api";
import contactApis from "@/apis/contact.api";
import postApis from "@/apis/post.api";
import productApis from "@/apis/product.api";
import siteSettingApis from "@/apis/site-setting.api";
import { DecorMode } from "@/constants/decor";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import PATH from "@/constants/path";

const trafficChartConfig = {
  views: {
    label: "Lượt xem",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

const contentChartConfig = {
  count: {
    label: "Số lượng",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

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

const formatPrice = (value: number | null) => {
  if (value === null || value === undefined) return "Liên hệ";
  return `${value.toLocaleString("vi-VN")}đ`;
};

export default function DashboardOverview() {
  const {
    data: productsData,
    isLoading: loadingProducts,
    isError: errorProducts,
  } = useQuery({
    queryKey: ["overview-products"],
    queryFn: () => productApis.list({ languageId: "vi" }),
  });

  const {
    data: postsData,
    isLoading: loadingPosts,
    isError: errorPosts,
  } = useQuery({
    queryKey: ["overview-posts"],
    queryFn: () => postApis.list({ languageId: "vi" }),
  });

  const { data: prodCatsData } = useQuery({
    queryKey: ["overview-product-categories"],
    queryFn: () => productCategoryApis.list({ languageId: "vi" }),
  });

  const { data: postCatsData } = useQuery({
    queryKey: ["overview-post-categories"],
    queryFn: () => postCategoryApis.list({ languageId: "vi" }),
  });

  const {
    data: bannersData,
    isLoading: loadingBanners,
  } = useQuery({
    queryKey: ["overview-banners"],
    queryFn: () => bannerApis.list(),
  });

  const { data: contactsData, isLoading: loadingContacts } = useQuery({
    queryKey: ["overview-contacts"],
    queryFn: () => contactApis.list(),
    refetchInterval: 30 * 1000,
  });

  const { data: analyticsData } = useQuery({
    queryKey: ["overview-analytics"],
    queryFn: () => analyticsApis.getSummary({ days: 7 }),
    refetchInterval: 30 * 1000,
  });

  const { data: siteSettingData } = useQuery({
    queryKey: ["dashboard-site-settings"],
    queryFn: () => siteSettingApis.get(),
    staleTime: 30 * 1000,
  });

  const currentDecorMode = siteSettingData?.payload?.decorMode ?? DecorMode.NONE;
  const decorModeLabel: Record<DecorMode, string> = {
    [DecorMode.NONE]: "Đang tắt",
    [DecorMode.CHRISTMAS]: "Giáng Sinh (Noel)",
    [DecorMode.TET]: "Tết Nguyên Đán",
    [DecorMode.REUNIFICATION_30_4]: "Giải phóng miền Nam 30/4",
    [DecorMode.MID_AUTUMN]: "Tết Trung Thu",
    [DecorMode.NATIONAL_DAY_2_9]: "Quốc khánh 2/9",
    [DecorMode.KIM_PHU_BIRTHDAY]: "Sinh nhật Kim Phú",
  };

  const products = productsData?.payload?.data ?? [];
  const posts = postsData?.payload?.data ?? [];
  const prodCats = prodCatsData?.payload?.data ?? [];
  const postCats = postCatsData?.payload?.data ?? [];
  const banners = bannersData?.payload?.data ?? [];
  const contacts = contactsData?.payload?.data ?? [];
  const unreadContacts = contactsData?.payload?.unreadCount ?? 0;
  const dailyViews = analyticsData?.payload?.dailyViews ?? [];
  const total7DayViews = analyticsData?.payload?.totalViews ?? 0;

  const contentChartData = [
    { name: "Sản phẩm", count: products.length },
    { name: "Bài viết", count: posts.length },
    { name: "Liên hệ", count: contacts.length },
    { name: "Banner", count: banners.length },
  ];

  const activeProducts = products.filter((p) => p.isActive).length;
  const homeProducts = products.filter((p) => p.showOnHome).length;
  const publishedPosts = posts.filter((p) => p.isPublished).length;
  const homePosts = posts.filter((p) => p.showOnHome).length;
  const activeHeroes = banners.filter(
    (b) => b.type === "HERO" && b.isActive,
  ).length;
  const activePageBanners = banners.filter(
    (b) => b.type === "PAGE" && b.isActive,
  ).length;

  const kpiCards = [
    {
      title: "Liên hệ khách hàng",
      value: loadingContacts ? "—" : String(contacts.length),
      desc:
        unreadContacts > 0
          ? `${unreadContacts} yêu cầu mới chưa đọc`
          : "Tất cả yêu cầu đã được xử lý",
      icon: MessageSquareQuote,
      accent:
        unreadContacts > 0
          ? "bg-primary text-primary-foreground shadow-sm"
          : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      href: PATH.DASHBOARD_QUOTES,
      highlight: unreadContacts > 0,
    },
    {
      title: "Sản phẩm",
      value: loadingProducts ? "—" : String(products.length),
      desc: `${activeProducts} đang hiện • ${homeProducts} trang chủ • ${prodCats.length} danh mục`,
      icon: Package,
      accent: "bg-primary/10 text-primary",
      href: PATH.DASHBOARD_PRODUCTS,
      highlight: false,
    },
    {
      title: "Bài viết & Tin tức",
      value: loadingPosts ? "—" : String(posts.length),
      desc: `${publishedPosts} xuất bản • ${homePosts} trang chủ • ${postCats.length} danh mục`,
      icon: FileText,
      accent: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
      href: PATH.DASHBOARD_POSTS,
      highlight: false,
    },
    {
      title: "Banner & Hero",
      value: loadingBanners ? "—" : String(banners.length),
      desc: `${activeHeroes} Hero Carousel • ${activePageBanners}/5 banner trang`,
      icon: Layers,
      accent: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      href: PATH.DASHBOARD_BANNER,
      highlight: false,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header & Thao tác nhanh */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            Tổng quan hệ thống
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Theo dõi dữ liệu thật từ cơ sở dữ liệu sản phẩm, bài viết, danh mục và banner.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={PATH.HOME}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card px-3.5 py-2.5 text-sm font-bold text-foreground hover:border-primary/40 hover:bg-muted transition-colors"
          >
            <ExternalLink className="size-4 text-orange-500" />
            <span>Xem website</span>
          </Link>
          <Link
            href={`${PATH.DASHBOARD_POSTS}/create`}
            className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card px-3.5 py-2.5 text-sm font-bold text-foreground hover:border-primary/40 hover:bg-muted transition-colors"
          >
            <FileText className="size-4 text-primary" />
            <span>Viết bài mới</span>
          </Link>
          <Link
            href={`${PATH.DASHBOARD_PRODUCTS}/create`}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
          >
            <Plus className="size-4" />
            <span>Thêm sản phẩm</span>
          </Link>
        </div>
      </div>

      {/* Alert thông báo tính năng trang trí website theo lễ hội */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-linear-to-r from-amber-500/10 via-primary/5 to-card px-5 py-3.5 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Sparkles className="size-4.5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground">
              Trang trí website theo lễ hội · Hiện tại:{" "}
              <span className="text-primary">
                {decorModeLabel[currentDecorMode]}
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              Bạn có thể chủ động bật/tắt chế độ Giáng Sinh (Noel) hoặc Tết
              Nguyên Đán cho toàn bộ website trong phần Cài đặt.
            </p>
          </div>
        </div>

        <Link
          href={PATH.DASHBOARD_SETTING}
          className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors shrink-0"
        >
          <span>Thay đổi chế độ</span>
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      {/* 4 Thẻ KPI thật */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className={`group rounded-2xl border p-5 shadow-xs transition-all hover:shadow-md ${
                card.highlight
                  ? "border-primary/50 bg-linear-to-br from-primary/10 via-card to-card ring-1 ring-primary/20"
                  : "border-border/80 bg-card hover:border-primary/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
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
            </Link>
          );
        })}
      </div>

      {/* Khu vực nổi bật: Yêu cầu liên hệ khách hàng mới nhất */}
      <section className="rounded-2xl border border-primary/30 bg-linear-to-br from-primary/5 via-card to-card shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <MessageSquareQuote className="size-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-foreground uppercase">
                  Liên hệ khách hàng mới nhất
                </h2>
                {unreadContacts > 0 && (
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-black text-primary-foreground">
                    {unreadContacts} chưa đọc
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Ưu tiên phản hồi nhanh các yêu cầu báo giá và tư vấn từ khách hàng.
              </p>
            </div>
          </div>

          <Link
            href={PATH.DASHBOARD_QUOTES}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors"
          >
            <span>Quản lý tất cả</span>
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        {loadingContacts ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>Đang tải yêu cầu liên hệ...</span>
          </div>
        ) : contacts.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            Chưa có yêu cầu liên hệ nào từ khách hàng.
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {contacts.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${
                  !item.isRead ? "bg-primary/5" : "hover:bg-muted/30"
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.isRead && (
                      <span className="size-2 rounded-full bg-primary shrink-0" />
                    )}
                    <Link
                      href={PATH.DASHBOARD_QUOTES}
                      className="text-sm font-bold text-foreground hover:text-primary transition-colors"
                    >
                      {item.fullName}
                    </Link>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3" />
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <a
                      href={`tel:${item.phone}`}
                      className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                    >
                      <Phone className="size-3.5" />
                      <span>{item.phone}</span>
                    </a>
                    {item.email && (
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
                      >
                        <Mail className="size-3.5" />
                        <span>{item.email}</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {item.interestedProducts.map((prodId) => (
                    <span
                      key={prodId}
                      className="rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
                    >
                      {PRODUCT_LABELS[prodId] || prodId}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Biểu đồ shadcn/ui: Lượt truy cập 7 ngày & Tổng quan dữ liệu */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* AreaChart: Lượt truy cập 7 ngày qua */}
        <section className="lg:col-span-7 rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <TrendingUp className="size-4.5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-black uppercase text-foreground">
                  Lượt truy cập 7 ngày qua
                </h2>
                <p className="text-xs text-muted-foreground">
                  Tổng cộng {total7DayViews.toLocaleString("vi-VN")} lượt xem trong 7 ngày gần nhất
                </p>
              </div>
            </div>
            <Link
              href={PATH.DASHBOARD_ANALYTICS}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline shrink-0"
            >
              <span>Chi tiết</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <ChartContainer
            config={trafficChartConfig}
            className="h-[230px] w-full"
          >
            <AreaChart
              data={dailyViews}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="fillViews" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-views)"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-views)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Area
                dataKey="views"
                type="monotone"
                fill="url(#fillViews)"
                stroke="var(--color-views)"
                strokeWidth={2.5}
              />
            </AreaChart>
          </ChartContainer>
        </section>

        {/* BarChart: Tổng quan nội dung hệ thống */}
        <section className="lg:col-span-5 rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <BarChart3 className="size-4.5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black uppercase text-foreground">
                Phân bổ dữ liệu hệ thống
              </h2>
              <p className="text-xs text-muted-foreground">
                Sản phẩm, bài viết, yêu cầu liên hệ và banner
              </p>
            </div>
          </div>

          <ChartContainer
            config={contentChartConfig}
            className="h-[230px] w-full"
          >
            <BarChart
              data={contentChartData}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <ChartTooltip
                cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                content={<ChartTooltipContent />}
              />
              <Bar
                dataKey="count"
                fill="var(--color-count)"
                radius={[8, 8, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ChartContainer>
        </section>
      </div>

      {/* 2 Cột: Sản phẩm mới nhất & Bài viết mới nhất */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Sản phẩm mới nhất */}
        <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
            <h2 className="text-base font-black text-foreground uppercase">
              Sản phẩm mới nhất
            </h2>
            <Link
              href={PATH.DASHBOARD_PRODUCTS}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <span>Xem tất cả</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {loadingProducts ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              <span>Đang tải...</span>
            </div>
          ) : products.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Chưa có sản phẩm nào trong cơ sở dữ liệu.
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {products.slice(0, 5).map((item) => {
                const name = item.translations[0]?.name || `#${item.id}`;
                return (
                  <Link
                    key={item.id}
                    href={`${PATH.DASHBOARD_PRODUCTS}/${item.id}/edit`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted flex items-center justify-center">
                        {item.thumbnail ? (
                          <Image
                            src={item.thumbnail}
                            alt={name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        ) : (
                          <ImageIcon className="size-4 text-muted-foreground/40" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">
                          {name}
                        </p>
                        <p className="text-xs font-semibold text-primary">
                          {formatPrice(item.basePrice)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                        item.isActive
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.isActive ? (
                        <>
                          <Eye className="size-3" />
                          <span>Hiện</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="size-3" />
                          <span>Ẩn</span>
                        </>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Bài viết mới nhất */}
        <section className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
            <h2 className="text-base font-black text-foreground uppercase">
              Bài viết mới nhất
            </h2>
            <Link
              href={PATH.DASHBOARD_POSTS}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <span>Xem tất cả</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {loadingPosts ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              <span>Đang tải...</span>
            </div>
          ) : posts.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Chưa có bài viết nào trong cơ sở dữ liệu.
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {posts.slice(0, 5).map((item) => {
                const title = item.translations[0]?.title || `#${item.id}`;
                return (
                  <Link
                    key={item.id}
                    href={`${PATH.DASHBOARD_POSTS}/${item.id}/edit`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted flex items-center justify-center">
                        {item.thumbnail ? (
                          <Image
                            src={item.thumbnail}
                            alt={title}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <ImageIcon className="size-4 text-muted-foreground/40" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">
                          {title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                        item.isPublished
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.isPublished ? (
                        <>
                          <Eye className="size-3" />
                          <span>Xuất bản</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="size-3" />
                          <span>Nháp</span>
                        </>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
