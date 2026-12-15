'use client'

import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Building2, Loader2, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import z from 'zod'

import siteSettingApis from '@/apis/site-setting.api'
import { toast } from '@/components/ui/toast'
import SHOP_INFO from '@/constants/info'

const OptionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500, { message: 'Đường dẫn tối đa 500 ký tự' })
  .refine((val) => !val || /^https?:\/\/.+/.test(val), {
    message: 'Đường dẫn phải bắt đầu bằng http:// hoặc https://',
  })

const OptionalPhoneSchema = z
  .string()
  .trim()
  .max(30, { message: 'Số điện thoại tối đa 30 ký tự' })
  .refine((val) => !val || /^\+?\d{9,15}$/.test(val), {
    message: 'Số điện thoại chỉ gồm 9 đến 15 chữ số (không chứa khoảng trắng)',
  })

const OptionalEmailSchema = z
  .string()
  .trim()
  .max(150, { message: 'Email tối đa 150 ký tự' })
  .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
    message: 'Email không đúng định dạng',
  })

const SiteInfoSchema = z.object({
  hotlineNumber: OptionalPhoneSchema,
  hotlineText: z
    .string()
    .trim()
    .max(50, { message: 'Hotline hiển thị tối đa 50 ký tự' }),
  zaloNumber: OptionalPhoneSchema,
  email: OptionalEmailSchema,
  address: z
    .string()
    .trim()
    .max(300, { message: 'Địa chỉ tối đa 300 ký tự' })
    .refine((val) => !val || val.length >= 5, {
      message: 'Địa chỉ phải có ít nhất 5 ký tự',
    }),
  facebookUrl: OptionalHttpUrlSchema,
  tiktokUrl: OptionalHttpUrlSchema,
  youtubeUrl: OptionalHttpUrlSchema,
})

type SiteInfoFormValues = z.infer<typeof SiteInfoSchema>

export default function InfoSettings() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-site-settings'],
    queryFn: () => siteSettingApis.get(),
    staleTime: 30 * 1000,
  })

  const form = useForm<SiteInfoFormValues>({
    resolver: zodResolver(SiteInfoSchema),
    defaultValues: {
      hotlineNumber: SHOP_INFO.HOTLINE.NUMBER,
      hotlineText: SHOP_INFO.HOTLINE.TEXT,
      zaloNumber: SHOP_INFO.ZALO_NUMBER,
      email: SHOP_INFO.EMAIL,
      address: SHOP_INFO.ADDRESS,
      facebookUrl: SHOP_INFO.FACEBOOK_URL,
      tiktokUrl: SHOP_INFO.TIKTOK_URL,
      youtubeUrl: SHOP_INFO.YOUTUBE_URL,
    },
  })

  React.useEffect(() => {
    const s = data?.payload
    if (!s) return
    form.reset({
      hotlineNumber: s.hotlineNumber ?? '',
      hotlineText: s.hotlineText ?? '',
      zaloNumber: s.zaloNumber ?? '',
      email: s.email ?? '',
      address: s.address ?? '',
      facebookUrl: s.facebookUrl ?? '',
      tiktokUrl: s.tiktokUrl ?? '',
      youtubeUrl: s.youtubeUrl ?? '',
    })
  }, [data, form])

  const updateMutation = useMutation({
    mutationFn: (values: SiteInfoFormValues) => siteSettingApis.updateDecorMode(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-site-settings'] })
      queryClient.invalidateQueries({ queryKey: ['public-site-settings'] })
      toast.add({
        title: 'Đã lưu thông tin liên hệ thành công',
        type: 'success',
      })
    },
    onError: () => {
      toast.add({
        title: 'Lưu thông tin liên hệ thất bại',
        type: 'error',
      })
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    updateMutation.mutate(values)
  })

  return (
    <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-5">
      <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Building2 className="size-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black uppercase text-foreground">
              Thông tin liên hệ & Mạng xã hội
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Cập nhật hotline, địa chỉ, email và các đường dẫn mạng xã hội hiển thị trên website.
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" />
          <span>Đang tải thông tin liên hệ...</span>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Số Hotline (gọi điện)
              </label>
              <input
                type="text"
                {...form.register('hotlineNumber')}
                placeholder="0971069294"
                className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {form.formState.errors.hotlineNumber && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.hotlineNumber.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Hotline hiển thị
              </label>
              <input
                type="text"
                {...form.register('hotlineText')}
                placeholder="097 106 92 94"
                className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {form.formState.errors.hotlineText && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.hotlineText.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Số điện thoại Zalo
              </label>
              <input
                type="text"
                {...form.register('zaloNumber')}
                placeholder="0971069294"
                className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {form.formState.errors.zaloNumber && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.zaloNumber.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Email liên hệ
              </label>
              <input
                type="email"
                {...form.register('email')}
                placeholder="info.kesatkimphu@gmail.com"
                className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {form.formState.errors.email && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Địa chỉ
              </label>
              <input
                type="text"
                {...form.register('address')}
                placeholder="327/27 Hà Huy Giáp, Phường Thới An, TP.HCM"
                className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {form.formState.errors.address && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.address.message}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-border/60 pt-4 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Mạng xã hội
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  Facebook URL
                </label>
                <input
                  type="url"
                  {...form.register('facebookUrl')}
                  placeholder="https://www.facebook.com/..."
                  className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {form.formState.errors.facebookUrl && (
                  <p className="mt-1 text-xs text-destructive">
                    {form.formState.errors.facebookUrl.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  TikTok URL
                </label>
                <input
                  type="url"
                  {...form.register('tiktokUrl')}
                  placeholder="https://www.tiktok.com/@..."
                  className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {form.formState.errors.tiktokUrl && (
                  <p className="mt-1 text-xs text-destructive">
                    {form.formState.errors.tiktokUrl.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  YouTube URL
                </label>
                <input
                  type="url"
                  {...form.register('youtubeUrl')}
                  placeholder="https://www.youtube.com/@..."
                  className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {form.formState.errors.youtubeUrl && (
                  <p className="mt-1 text-xs text-destructive">
                    {form.formState.errors.youtubeUrl.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all disabled:opacity-60 cursor-pointer"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  <span>Lưu thông tin</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
