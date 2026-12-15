import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  MapPin,
  PhoneCall,
  Mail,
  Clock,
  ChevronRight,
} from "lucide-react";
import PageBanner from "@/components/page-banner";
import ScrollReveal from "@/components/scroll-reveal";
import { getServerShopInfo } from "@/lib/shop-info.server";
import ContactForm from "./_components/contact-form";

export const metadata: Metadata = {
  title: "Liên Hệ Tư Vấn & Báo Giá | Kệ Kim Phú",
  description:
    "Kim Phú sẵn sàng hỗ trợ quý khách tìm hiểu sản phẩm, lựa chọn quy cách phù hợp và cung cấp thông tin báo giá kệ sắt theo nhu cầu sử dụng.",
  openGraph: {
    type: "website",
    siteName: "Kệ Kim Phú",
    url: "/lien-he",
    title: "Liên Hệ Tư Vấn & Báo Giá | Kệ Kim Phú",
    description:
      "Kim Phú sẵn sàng hỗ trợ quý khách tìm hiểu sản phẩm, lựa chọn quy cách phù hợp và cung cấp thông tin báo giá kệ sắt theo nhu cầu sử dụng.",
  },
};

export default async function ContactPage() {
  const [t, SHOP_INFO] = await Promise.all([
    getTranslations("ContactPage"),
    getServerShopInfo(),
  ]);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background">
      {/* 0. BANNER TRANG LIÊN HỆ (hiển thị khi bật trong Dashboard) */}
      <PageBanner pageKey="lien-he" alt="Liên hệ tư vấn & báo giá - Kệ Kim Phú" />

      {/* 1. BREADCRUMB GỌN GÀNG */}
      <div className="border-b border-border/80 bg-muted/30 py-3.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Link
              href="/"
              className="hover:text-primary transition-colors font-medium"
            >
              {t("breadcrumb.home")}
            </Link>
            <ChevronRight className="size-4 opacity-50" />
            <span className="text-foreground font-semibold">
              {t("breadcrumb.current")}
            </span>
          </nav>
        </div>
      </div>

      {/* 2. THÔNG TIN LIÊN HỆ (TRÁI) & FORM ĐĂNG KÝ TƯ VẤN (PHẢI) */}
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Cột trái: Thông tin liên hệ + Bản đồ */}
            <div className="lg:col-span-5 space-y-8">
              <ScrollReveal direction="up" duration={600}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Địa chỉ */}
                  <div className="space-y-2">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <MapPin className="size-5 text-orange-500" />
                    </div>
                    <h3 className="text-sm font-black text-primary uppercase">
                      {t("info.officeTitle")}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {SHOP_INFO.ADDRESS}
                    </p>
                  </div>

                  {/* Thời gian làm việc */}
                  <div className="space-y-2">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Clock className="size-5 text-orange-500" />
                    </div>
                    <h3 className="text-sm font-black text-primary uppercase">
                      {t("info.hoursTitle")}
                    </h3>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p className="font-semibold text-foreground">
                        {t("info.hoursDays")}
                      </p>
                      <p>{t("info.hoursMorning")}</p>
                      <p>{t("info.hoursAfternoon")}</p>
                    </div>
                  </div>

                  {/* Hotline & Email */}
                  {(SHOP_INFO.HOTLINE.NUMBER || SHOP_INFO.HOTLINE.TEXT || SHOP_INFO.EMAIL) && (
                    <div className="sm:col-span-2 space-y-2 pt-4 border-t border-border/60">
                      <h3 className="text-sm font-black text-primary uppercase">
                        {t("info.contactTitle")}
                      </h3>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 text-sm text-muted-foreground">
                        {(SHOP_INFO.HOTLINE.NUMBER || SHOP_INFO.HOTLINE.TEXT) && (
                          <a
                            href={`tel:${SHOP_INFO.HOTLINE.NUMBER || SHOP_INFO.HOTLINE.TEXT}`}
                            className="inline-flex items-center gap-2 font-bold text-orange-600 dark:text-orange-400 hover:underline"
                          >
                            <PhoneCall className="size-4 text-primary shrink-0" />
                            <span>
                              {t("info.hotlineLabel")} {SHOP_INFO.HOTLINE.TEXT || SHOP_INFO.HOTLINE.NUMBER}
                            </span>
                          </a>
                        )}
                        {SHOP_INFO.EMAIL && (
                          <a
                            href={`mailto:${SHOP_INFO.EMAIL}`}
                            className="inline-flex items-center gap-2 hover:text-foreground transition-colors"
                          >
                            <Mail className="size-4 text-primary shrink-0" />
                            <span>
                              {t("info.emailLabel")} {SHOP_INFO.EMAIL}
                            </span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollReveal>

              {/* Bản đồ Google Maps (chỉ hiển thị khi có địa chỉ trong Cài đặt) */}
              {SHOP_INFO.ADDRESS && (
                <ScrollReveal direction="up" delay={120} duration={650}>
                  <div className="overflow-hidden rounded-2xl border border-border/80 bg-card p-2 shadow-sm">
                    <div className="relative h-72 w-full rounded-xl overflow-hidden bg-muted">
                      <iframe
                        title={SHOP_INFO.ADDRESS}
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(SHOP_INFO.ADDRESS)}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="size-full"
                      />
                    </div>
                    <div className="p-3 text-center">
                      <span className="text-sm font-bold text-foreground block">
                        {t("map.title")}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {SHOP_INFO.ADDRESS}
                      </span>
                    </div>
                  </div>
                </ScrollReveal>
              )}
            </div>

            {/* Cột phải: Form đăng ký tư vấn & báo giá */}
            <div className="lg:col-span-7">
              <ScrollReveal direction="up" delay={80} duration={650}>
                <ContactForm />
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
