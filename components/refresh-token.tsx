"use client";

import { usePathname, useRouter } from "next/navigation";
import React from "react";

import PATH from "@/constants/path";
import { handleCheckAndRefreshToken } from "@/lib/utils";

const UNAUTHORIZED_PATHS: string[] = [
  PATH.LOGIN,
  PATH.REFRESH_TOKEN,
  PATH.LOGOUT,
];

export default function RefreshToken() {
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    /**
     * Các trang không cần đăng nhập thì không cần chạy kiểm tra refresh token
     */
    if (UNAUTHORIZED_PATHS.includes(pathname)) return;

    let interval: ReturnType<typeof setInterval> | null = null;

    const onError = () => {
      if (interval) clearInterval(interval);
      router.replace(PATH.LOGIN);
    };

    // Chạy ngay lần đầu khi mount
    handleCheckAndRefreshToken({ onError });

    // Chạy định kỳ để tự động làm mới accessToken trước khi hết hạn
    const TIMEOUT = 1000;
    interval = setInterval(() => {
      handleCheckAndRefreshToken({ onError });
    }, TIMEOUT);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [pathname, router]);

  return null;
}
