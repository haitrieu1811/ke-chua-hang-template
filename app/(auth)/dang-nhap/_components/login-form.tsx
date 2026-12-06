"use client";

import * as React from "react";
import { Loader2, LogIn, ShieldCheck, User } from "lucide-react";
import Logo from "@/components/logo";
import PasswordInput from "@/components/password-input";

export default function LoginForm() {
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.");
      return;
    }

    setLoading(true);
    // Placeholder xử lý đăng nhập — nối API xác thực tại đây
    setTimeout(() => {
      setLoading(false);
    }, 600);
  };

  return (
    <div className="w-full max-w-md">
      <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-9 shadow-xl">
        {/* Logo & Tiêu đề */}
        <div className="flex flex-col items-center text-center">
          <Logo size="md" />

          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary uppercase tracking-wider">
            <ShieldCheck className="size-3.5 text-orange-500" />
            Dashboard Quản Trị
          </div>

          <h1 className="mt-3 text-2xl font-black tracking-tight text-foreground uppercase">
            Đăng nhập hệ thống
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Nhập tên tài khoản và mật khẩu để truy cập bảng điều khiển.
          </p>
        </div>

        {/* Form đăng nhập */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
            >
              {error}
            </div>
          )}

          {/* 1. Tên tài khoản */}
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-semibold text-foreground mb-1.5"
            >
              Tên tài khoản <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                id="username"
                name="username"
                type="text"
                required
                autoComplete="username"
                autoFocus
                placeholder="Nhập tên tài khoản"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-border/80 bg-background pl-10 pr-4 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* 2. Mật khẩu */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-foreground mb-1.5"
            >
              Mật khẩu <span className="text-destructive">*</span>
            </label>
            <PasswordInput
              id="password"
              name="password"
              required
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Nút Đăng nhập */}
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-md hover:bg-primary/90 transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer uppercase"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Đang đăng nhập...</span>
              </>
            ) : (
              <>
                <LogIn className="size-4" />
                <span>Đăng nhập</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
