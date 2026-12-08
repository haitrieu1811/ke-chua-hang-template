'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Loader2, LogIn, ShieldCheck, User } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'

import authApis from '@/apis/auth.api'
import Logo from '@/components/logo'
import PasswordInput from '@/components/password-input'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { LoginBodySchema, LoginBodyType } from '@/schemas/auth.schema'
import { handleErrorApi } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import PATH from '@/constants/path'

export default function LoginForm() {
  const router = useRouter()
  const form = useForm<LoginBodyType>({
    resolver: zodResolver(LoginBodySchema),
    defaultValues: {
      username: '',
      password: '',
    },
  })

  const loginMutation = useMutation({
    mutationKey: ['login'],
    mutationFn: authApis.login,
    onSuccess: () => {
      toast.add({
        title: 'Đăng nhập thành công',
        description: 'Đang chuyển đến trang quản trị...',
        type: 'success',
      })
      router.push(PATH.DASHBOARD)
      router.refresh()
    },
    onError: (error) => {
      handleErrorApi({
        error,
        setError: form.setError,
      })
    },
  })

  const onSubmit = form.handleSubmit((data) => {
    loginMutation.mutate(data)
  })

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

          <h1 className="mt-3 text-2xl font-black tracking-tight text-foreground uppercase">Đăng nhập hệ thống</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Nhập tên tài khoản và mật khẩu để truy cập bảng điều khiển.
          </p>
        </div>

        {/* Form đăng nhập */}
        <form onSubmit={onSubmit} className="mt-7 space-y-5">
          {/* 1. Tên tài khoản */}
          <Controller
            control={form.control}
            name="username"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  Tên tài khoản <span className="text-destructive">*</span>
                </FieldLabel>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="Nhập tên tài khoản"
                    className="w-full rounded-xl border border-border/80 bg-background pl-10 pr-4 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {/* 2. Mật khẩu */}
          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  Mật khẩu <span className="text-destructive">*</span>
                </FieldLabel>
                <PasswordInput
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="Nhập mật khẩu"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {/* Nút Đăng nhập */}
          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-md hover:bg-primary/90 transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer uppercase"
          >
            {loginMutation.isPending ? (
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
  )
}
