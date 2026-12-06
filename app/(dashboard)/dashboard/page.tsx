import Link from "next/link";
import {
  ArrowUpRight,
  Eye,
  FileText,
  Layers,
  MessageSquareQuote,
  Package,
  Plus,
  TrendingUp,
} from "lucide-react";

const KPI_CARDS = [
  {
    title: "Sản phẩm đang hiển thị",
    value: "3",
    change: "3 nhóm chủ lực",
    icon: Package,
    accent: "bg-primary/10 text-primary",
  },
  {
    title: "Yêu cầu báo giá mới",
    value: "18",
    change: "+5 trong tuần này",
    icon: MessageSquareQuote,
    accent: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  {
    title: "Bài viết đã xuất bản",
    value: "7",
    change: "Đa ngôn ngữ VI / EN / ZH",
    icon: FileText,
    accent: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    title: "Lượt truy cập tháng",
    value: "4.280",
    change: "+12,4% so với tháng trước",
    icon: Eye,
    accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
];

const RECENT_INQUIRIES = [
  {
    id: "BG-1042",
    name: "Nguyễn Minh Tuấn",
    phone: "0903 456 789",
    product: "Kệ Selective",
    date: "Hôm nay, 10:25",
    status: "Mới",
    statusClass: "bg-primary/10 text-primary",
  },
  {
    id: "BG-1041",
    name: "Trần Thị Lan Anh",
    phone: "0918 224 510",
    product: "Kệ Trung tải",
    date: "Hôm nay, 08:40",
    status: "Đang tư vấn",
    statusClass: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  {
    id: "BG-1040",
    name: "Lê Quốc Bảo",
    phone: "0977 812 309",
    product: "Kệ V lỗ",
    date: "Hôm qua, 16:15",
    status: "Đã báo giá",
    statusClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "BG-1039",
    name: "Phạm Hoàng Nam",
    phone: "0932 619 884",
    product: "Kệ Selective, Kệ Trung tải",
    date: "04/12/2026",
    status: "Đã báo giá",
    statusClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
];

const PRODUCT_GROUPS = [
  {
    name: "Hệ thống kệ công nghiệp",
    detail: "Kệ Selective • 1.000 - 3.500kg / pallet",
    count: "1 sản phẩm",
    slug: "/san-pham/ke-selective",
  },
  {
    name: "Kệ Trung tải",
    detail: "Kệ kho bốc xếp tay • 300 - 800kg / tầng",
    count: "1 sản phẩm",
    slug: "/san-pham/ke-trung-tai",
  },
  {
    name: "Kệ V lỗ",
    detail: "Kệ sắt đa năng • 80 - 150kg / tầng",
    count: "1 sản phẩm",
    slug: "/san-pham/ke-v-lo",
  },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header chào mừng & Thao tác nhanh */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            Tổng quan hệ thống
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Theo dõi nhanh sản phẩm, bài viết và yêu cầu tư vấn từ khách hàng Kệ Kim Phú.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/bai-viet"
            className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card px-4 py-2.5 text-sm font-bold text-foreground hover:border-primary/40 hover:bg-muted transition-colors"
          >
            <FileText className="size-4 text-orange-500" />
            <span>Viết bài mới</span>
          </Link>
          <Link
            href="/dashboard/san-pham"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
          >
            <Plus className="size-4" />
            <span>Thêm sản phẩm</span>
          </Link>
        </div>
      </div>

      {/* 4 Thẻ KPI tổng quan */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map((card) => {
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
              <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <TrendingUp className="size-3.5 text-emerald-500 shrink-0" />
                <span>{card.change}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Khu vực nội dung chính 2 cột */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Bảng yêu cầu báo giá gần đây */}
        <section className="lg:col-span-8 rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
            <div>
              <h2 className="text-base font-black text-foreground uppercase">
                Yêu cầu báo giá gần đây
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Khách hàng gửi thông tin từ trang Liên hệ
              </p>
            </div>
            <Link
              href="/dashboard/lien-he"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <span>Xem tất cả</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/60 bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-bold">Khách hàng</th>
                  <th className="px-5 py-3 font-bold">Nhu cầu sản phẩm</th>
                  <th className="px-5 py-3 font-bold">Thời gian</th>
                  <th className="px-5 py-3 font-bold text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {RECENT_INQUIRIES.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-foreground">
                        {item.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {item.phone} • {item.id}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-foreground">
                      {item.product}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">
                      {item.date}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${item.statusClass}`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Cột phải: Tổng quan danh mục sản phẩm */}
        <section className="lg:col-span-4 rounded-2xl border border-border/80 bg-card shadow-xs flex flex-col">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
            <div className="flex items-center gap-2">
              <Layers className="size-4.5 text-orange-500" />
              <h2 className="text-base font-black text-foreground uppercase">
                Nhóm sản phẩm
              </h2>
            </div>
            <Link
              href="/san-pham"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              <span>Trang ngoài</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="flex-1 divide-y divide-border/60 px-5">
            {PRODUCT_GROUPS.map((group) => (
              <div
                key={group.name}
                className="flex items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0">
                  <Link
                    href={group.slug}
                    target="_blank"
                    className="font-bold text-sm text-foreground hover:text-primary transition-colors block truncate"
                  >
                    {group.name}
                  </Link>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {group.detail}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-muted px-2.5 py-1 text-xs font-bold text-foreground">
                  {group.count}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
