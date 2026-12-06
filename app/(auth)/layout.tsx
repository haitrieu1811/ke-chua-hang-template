import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ModeToggle from "@/components/mode-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background overflow-hidden">
      {/* Nền gradient nhẹ đồng bộ nhận diện Kim Phú */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(220,38,38,0.08),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(249,115,22,0.12),transparent_70%)]" />

      {/* Thanh trên cùng gọn: quay lại trang chủ & đổi sáng/tối */}
      <header className="w-full px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card/80 backdrop-blur-sm px-3.5 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Về trang chủ</span>
          </Link>

          <ModeToggle />
        </div>
      </header>

      {/* Nội dung căn giữa */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        {children}
      </main>

      <footer className="py-4 text-center text-xs text-muted-foreground">
        © 2026 Kệ Kim Phú — Hệ thống quản trị nội bộ
      </footer>
    </div>
  );
}
