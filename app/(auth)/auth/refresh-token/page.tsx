"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import authApis from "@/apis/auth.api";
import PATH from "@/constants/path";
import { clearAuthLS, getRefreshTokenFromLS } from "@/lib/storage";
import { handleCheckAndRefreshToken } from "@/lib/utils";

function RefreshTokenHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refreshTokenFromUrl = searchParams.get("refreshToken");
  const redirectPathname = searchParams.get("redirect");

  React.useEffect(() => {
    const refreshTokenInLS = getRefreshTokenFromLS();

    // Nếu có refreshToken từ URL và khớp với LS (hoặc cookie còn hạn), tiến hành force refresh
    if (
      refreshTokenFromUrl &&
      (!refreshTokenInLS || refreshTokenFromUrl === refreshTokenInLS)
    ) {
      handleCheckAndRefreshToken({
        force: true,
        onSuccess: () => {
          router.replace(redirectPathname || PATH.DASHBOARD);
        },
        onError: () => {
          router.replace(PATH.LOGIN);
        },
      });
    } else {
      // Token không khớp hoặc không hợp lệ -> đăng xuất luôn
      authApis
        .logout()
        .catch(() => {})
        .finally(() => {
          clearAuthLS();
          router.replace(PATH.LOGIN);
        });
    }
  }, [router, refreshTokenFromUrl, redirectPathname]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background text-muted-foreground">
      <Loader2 className="size-7 animate-spin text-primary" />
      <p className="text-sm font-semibold">Đang làm mới phiên đăng nhập...</p>
    </div>
  );
}

export default function RefreshTokenPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Loader2 className="size-7 animate-spin text-primary" />
        </div>
      }
    >
      <RefreshTokenHandler />
    </React.Suspense>
  );
}
