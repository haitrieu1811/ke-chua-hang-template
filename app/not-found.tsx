import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Home } from "lucide-react";

import PATH from "@/constants/path";

export default async function NotFound() {
  const t = await getTranslations("NotFoundPage");

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-b from-primary/5 via-background to-background px-4 py-16 sm:px-6 lg:px-8">
      {/* Hiệu ứng nền nhẹ */}
      <div className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full bg-orange-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Cột hình ảnh minh họa 404 */}
        <div className="lg:col-span-7">
          <div className="relative aspect-16/9 w-full overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xl">
            <Image
              src="/images/not-found-404.jpg"
              alt={t("imageAlt")}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center"
            />
          </div>
        </div>

        {/* Cột nội dung & nút quay về trang chủ */}
        <div className="lg:col-span-5 text-center lg:text-left space-y-5">
          <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-primary">
            {t("badge")}
          </span>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground leading-tight">
            {t("title")}
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {t("description")}
          </p>

          <div className="pt-2">
            <Link
              href={PATH.HOME}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:-translate-y-0.5"
            >
              <Home className="size-4.5" />
              <span>{t("backHome")}</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
