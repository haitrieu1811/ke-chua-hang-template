"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import authApis from "@/apis/auth.api";
import PATH from "@/constants/path";
import { clearAuthLS } from "@/lib/storage";

export default function LogoutPage() {
  const router = useRouter();

  React.useEffect(() => {
    authApis
      .logout()
      .catch(() => {})
      .finally(() => {
        clearAuthLS();
        router.replace(PATH.LOGIN);
        router.refresh();
      });
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background text-muted-foreground">
      <Loader2 className="size-7 animate-spin text-primary" />
      <p className="text-sm font-semibold">Đang đăng xuất...</p>
    </div>
  );
}
