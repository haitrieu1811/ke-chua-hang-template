"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";

import siteSettingApis from "@/apis/site-setting.api";
import { DecorMode } from "@/constants/decor";
import { cn } from "@/lib/utils";

export interface LogoProps {
  /**
   * Theme sáng hoặc tối để thích ứng hoàn hảo với màu nền:
   * - "light": Dành cho background sáng (như Header)
   * - "dark": Dành cho background tối (như Footer nền đen/tối)
   */
  theme?: "light" | "dark";
  /** Kích thước của Logo: "sm" | "md" | "lg" */
  size?: "sm" | "md" | "lg";
  /** Giữ tương thích với props cũ */
  showSubtitle?: boolean;
  /** Link khi click vào logo, mặc định là "/" */
  href?: string;
  className?: string;
}

function LogoDecorBadge({
  mode,
  size,
}: {
  mode: DecorMode;
  size: "sm" | "md" | "lg";
}) {
  const badgeSize = {
    sm: "size-4",
    md: "size-5 sm:size-5.5",
    lg: "size-6 sm:size-7",
  }[size];

  if (mode === DecorMode.CHRISTMAS) {
    // Cây thông Noel
    return (
      <svg viewBox="0 0 36 42" className={cn(badgeSize, "shrink-0 drop-shadow-xs")} aria-hidden="true">
        <polygon points="18,1 19.6,5.2 24,5.2 20.4,7.8 21.8,12 18,9.4 14.2,12 15.6,7.8 12,5.2 16.4,5.2" fill="#facc15" />
        <polygon points="18,9 9,21 27,21" fill="#16a34a" />
        <polygon points="18,16 6,29 30,29" fill="#15803d" />
        <polygon points="18,23 4,36 32,36" fill="#166534" />
        <circle cx="15" cy="18" r="1.5" fill="#ef4444" />
        <circle cx="21" cy="24" r="1.6" fill="#facc15" />
        <circle cx="13" cy="30" r="1.6" fill="#38bdf8" />
        <circle cx="23" cy="32" r="1.5" fill="#ef4444" />
        <rect x="15.5" y="36" width="5" height="5" rx="1" fill="#78350f" />
      </svg>
    );
  }

  if (mode === DecorMode.REUNIFICATION_30_4) {
    // Cờ Mặt trận Dân tộc Giải phóng miền Nam Việt Nam (nửa đỏ - nửa xanh dương - sao vàng)
    return (
      <svg viewBox="0 0 42 32" className={cn(badgeSize, "shrink-0 drop-shadow-xs")} aria-hidden="true">
        <path d="M3 4 Q14 1 22 4 T39 4 L38.5 15 Q28 16.5 19 15 T3 15 Z" fill="#da251d" />
        <path d="M3 15 Q14 16.5 22 15 T38.5 15 L38 26 Q28 29 19 26 T3 26 Z" fill="#0066b3" />
        <polygon points="21,8.5 22.8,13.6 28.2,13.6 23.8,16.8 25.5,22 21,18.8 16.5,22 18.2,16.8 13.8,13.6 19.2,13.6" fill="#ffff00" />
      </svg>
    );
  }

  if (mode === DecorMode.NATIONAL_DAY_2_9) {
    // Lá cờ Tổ quốc Việt Nam (đỏ sao vàng)
    return (
      <svg viewBox="0 0 42 32" className={cn(badgeSize, "shrink-0 drop-shadow-xs")} aria-hidden="true">
        <path d="M3 4 Q14 1 22 4 T39 4 L38 26 Q28 29 19 26 T3 26 Z" fill="#da251d" />
        <polygon points="21,8.5 22.8,13.6 28.2,13.6 23.8,16.8 25.5,22 21,18.8 16.5,22 18.2,16.8 13.8,13.6 19.2,13.6" fill="#ffff00" />
      </svg>
    );
  }

  if (mode === DecorMode.MID_AUTUMN) {
    // Lồng đèn Trung Thu
    return (
      <svg viewBox="0 0 36 42" className={cn(badgeSize, "shrink-0 drop-shadow-xs")} aria-hidden="true">
        <line x1="18" y1="1" x2="18" y2="7" stroke="#f59e0b" strokeWidth="1.8" />
        <rect x="13" y="6" width="10" height="3" rx="1.2" fill="#facc15" />
        <ellipse cx="18" cy="20" rx="12" ry="11" fill="#dc2626" stroke="#facc15" strokeWidth="1.4" />
        <ellipse cx="18" cy="20" rx="6" ry="11" fill="none" stroke="#fde047" strokeWidth="1" opacity="0.8" />
        <polygon points="18,15 19.3,18.4 23,18.4 20,20.5 21.1,24 18,21.8 14.9,24 16,20.5 13,18.4 16.7,18.4" fill="#fde047" />
        <rect x="13" y="30" width="10" height="3" rx="1.2" fill="#facc15" />
        <line x1="18" y1="33" x2="18" y2="40" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (mode === DecorMode.TET) {
    // Bao lì xì Tết đỏ viền vàng kim có nắp gập & chữ Phúc/Tết cách điệu
    return (
      <svg viewBox="0 0 36 42" className={cn(badgeSize, "shrink-0 drop-shadow-xs -rotate-6")} aria-hidden="true">
        {/* Thân bao lì xì */}
        <rect x="4" y="4" width="28" height="34" rx="4.5" fill="#dc2626" stroke="#facc15" strokeWidth="1.5" />
        {/* Viền khung trong ánh vàng */}
        <rect x="7" y="7" width="22" height="28" rx="2.5" fill="none" stroke="#fde047" strokeWidth="0.7" opacity="0.7" />
        {/* Nắp gập cong phía trên */}
        <path d="M4.5 9 C11 18 25 18 31.5 9 L31.5 7.5 C31.5 5.5 30 4.5 28 4.5 L8 4.5 C6 4.5 4.5 5.5 4.5 7.5 Z" fill="#b91c1c" stroke="#facc15" strokeWidth="1.2" />
        {/* Khuy tròn vàng giữa nắp */}
        <circle cx="18" cy="15.5" r="4.5" fill="#facc15" stroke="#991b1b" strokeWidth="0.8" />
        <polygon points="18,12.5 21,15.5 18,18.5 15,15.5" fill="#dc2626" />
        {/* Hoa mai nhỏ trang trí dưới đáy */}
        <circle cx="18" cy="28" r="3" fill="#fde047" opacity="0.9" />
        <circle cx="18" cy="28" r="1.2" fill="#dc2626" />
      </svg>
    );
  }

  if (mode === DecorMode.KIM_PHU_BIRTHDAY) {
    // Bánh kem sinh nhật
    return (
      <svg viewBox="0 0 38 40" className={cn(badgeSize, "shrink-0 drop-shadow-xs")} aria-hidden="true">
        <ellipse cx="19" cy="5.5" rx="2" ry="3.5" fill="#f97316" />
        <ellipse cx="19" cy="6.2" rx="1" ry="2" fill="#fef08a" />
        <rect x="17.5" y="9" width="3" height="6" rx="1" fill="#fef3c7" stroke="#f59e0b" strokeWidth="0.8" />
        <rect x="9" y="15" width="20" height="9" rx="2.5" fill="#fda4af" stroke="#e11d48" strokeWidth="1" />
        <path d="M9 18 Q14 21 19 18 Q24 21 29 18 L29 15 L9 15 Z" fill="#fff1f2" />
        <rect x="5" y="24" width="28" height="11" rx="3" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
        <path d="M5 27 Q12 30 19 27 Q26 30 33 27 L33 24 L5 24 Z" fill="#fef08a" />
        <ellipse cx="19" cy="36" rx="16" ry="2.2" fill="#d4d4d8" />
      </svg>
    );
  }

  return null;
}

export function Logo({
  theme = "light",
  size = "md",
  href = "/",
  className,
}: LogoProps) {
  const isDark = theme === "dark";

  const { data: siteSetting } = useQuery({
    queryKey: ["public-site-settings"],
    queryFn: () => siteSettingApis.get(),
    staleTime: 30 * 1000,
  });

  const decorMode = siteSetting?.payload?.decorMode ?? DecorMode.NONE;

  const sizeClass = {
    sm: "h-9 w-auto",
    md: "h-11 sm:h-12 w-auto",
    lg: "h-14 sm:h-16 w-auto",
  }[size];

  const imageClass = cn(
    "object-contain transition-transform duration-300 group-hover:scale-[1.02]",
    sizeClass,
  );

  const content = (
    <div
      className={cn(
        "group relative inline-flex items-center transition-opacity hover:opacity-95 select-none",
        className,
      )}
    >
      {isDark ? (
        <Image
          src="/images/logo-dark.png"
          alt="Kệ Kim Phú"
          width={2061}
          height={763}
          loading="eager"
          className={imageClass}
        />
      ) : (
        <>
          <Image
            src="/images/logo.png"
            alt="Kệ Kim Phú"
            width={851}
            height={315}
            loading="eager"
            className={cn(imageClass, "dark:hidden")}
          />
          <Image
            src="/images/logo-dark.png"
            alt="Kệ Kim Phú"
            width={2061}
            height={763}
            loading="eager"
            className={cn(imageClass, "hidden dark:block")}
          />
        </>
      )}
      {decorMode !== DecorMode.NONE && (
        <span className="pointer-events-none absolute top-0 -right-4 z-10 inline-flex items-center">
          <LogoDecorBadge mode={decorMode} size={size} />
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} aria-label="Về trang chủ Kệ Kim Phú">
        {content}
      </Link>
    );
  }

  return content;
}

export default Logo;
