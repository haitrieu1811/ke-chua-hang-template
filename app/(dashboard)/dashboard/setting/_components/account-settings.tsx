"use client";

import * as React from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, KeyRound, Loader2, Save, Trash2, User, UserCog } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

import authApis from "@/apis/auth.api";
import mediaApis from "@/apis/media.api";
import PasswordInput from "@/components/password-input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { handleErrorApi } from "@/lib/utils";
import {
  ChangePasswordBodySchema,
  type ChangePasswordBodyType,
  UpdateProfileBodySchema,
  type UpdateProfileBodyType,
} from "@/schemas/auth.schema";

export default function AccountSettings() {
  const queryClient = useQueryClient();

  const { data: profileData, isLoading } = useQuery({
    queryKey: ["auth-profile"],
    queryFn: () => authApis.getProfile(),
  });

  const [pendingAvatarFile, setPendingAvatarFile] = React.useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = React.useState<string | null>(null);

  const profileForm = useForm<UpdateProfileBodyType>({
    resolver: zodResolver(UpdateProfileBodySchema),
    defaultValues: {
      name: "",
      avatar: null,
    },
  });

  const avatarValue = profileForm.watch("avatar");
  const displayedAvatar = avatarPreviewUrl ?? avatarValue;

  React.useEffect(() => {
    if (!profileData) return;
    profileForm.reset({
      name: profileData.payload.name,
      avatar: profileData.payload.avatar ?? null,
    });
    setPendingAvatarFile(null);
    setAvatarPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [profileData, profileForm]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setPendingAvatarFile(file);
    setAvatarPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return preview;
    });
  };

  const handleRemoveAvatar = () => {
    setPendingAvatarFile(null);
    setAvatarPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    profileForm.setValue("avatar", null, { shouldDirty: true });
  };

  const updateProfileMutation = useMutation({
    mutationKey: ["update-profile"],
    mutationFn: async (data: UpdateProfileBodyType) => {
      let avatarUrl = data.avatar ?? null;
      if (pendingAvatarFile) {
        const uploaded = await mediaApis.uploadImage(pendingAvatarFile);
        avatarUrl = uploaded.payload.url;
      }
      return authApis.updateProfile({
        name: data.name,
        avatar: avatarUrl,
      });
    },
    onSuccess: () => {
      setPendingAvatarFile(null);
      setAvatarPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      queryClient.invalidateQueries({ queryKey: ["auth-profile"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-me"] });
      toast.add({
        title: "Cập nhật thông tin thành công",
        type: "success",
      });
    },
    onError: (error) => {
      handleErrorApi({
        error,
        setError: profileForm.setError,
      });
    },
  });

  const passwordForm = useForm<ChangePasswordBodyType>({
    resolver: zodResolver(ChangePasswordBodySchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const changePasswordMutation = useMutation({
    mutationKey: ["change-password"],
    mutationFn: authApis.changePassword,
    onSuccess: (res) => {
      passwordForm.reset();
      toast.add({
        title: res.payload.message || "Đổi mật khẩu thành công",
        type: "success",
      });
    },
    onError: (error) => {
      handleErrorApi({
        error,
        setError: passwordForm.setError,
      });
    },
  });

  const onUpdateProfile = profileForm.handleSubmit((data) => {
    updateProfileMutation.mutate(data);
  });

  const onChangePassword = passwordForm.handleSubmit((data) => {
    changePasswordMutation.mutate(data);
  });

  return (
    <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-5">
      <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserCog className="size-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black uppercase text-foreground">
              Tài khoản & Bảo mật
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Cập nhật thông tin hiển thị và thay đổi mật khẩu đăng nhập hệ thống quản trị.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Card 1: Thông tin tài khoản */}
        <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-border/60 pb-4">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserCog className="size-5 text-orange-500" />
            </div>
            <div>
              <h2 className="text-base font-black text-foreground uppercase">
                Thông tin tài khoản
              </h2>
              <p className="text-xs text-muted-foreground">
                Thay đổi tên hiển thị của tài khoản
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              <span>Đang tải thông tin tài khoản...</span>
            </div>
          ) : (
            <form onSubmit={onUpdateProfile} className="mt-5 space-y-4">
              {/* Ảnh đại diện (Avatar) */}
              <div className="flex items-center gap-4 pb-2">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl border-2 border-border/80 bg-primary/10 flex items-center justify-center">
                  {displayedAvatar ? (
                    <Image
                      src={displayedAvatar}
                      alt={profileData?.payload.name || "Avatar"}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <span className="text-lg font-black text-primary">
                      {(profileData?.payload.name || "AD").slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Ảnh đại diện
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted transition-colors cursor-pointer">
                      <Camera className="size-3.5" />
                      <span>Đổi ảnh đại diện</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={updateProfileMutation.isPending}
                        className="hidden"
                        onChange={handleAvatarChange}
                      />
                    </label>
                    {displayedAvatar && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        disabled={updateProfileMutation.isPending}
                        className="inline-flex items-center gap-1 rounded-xl border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive hover:text-white transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Trash2 className="size-3.5" />
                        <span>Xóa ảnh</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <Controller
                control={profileForm.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="profile-name">
                      Tên hiển thị <span className="text-destructive">*</span>
                    </FieldLabel>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <input
                        {...field}
                        id="profile-name"
                        aria-invalid={fieldState.invalid}
                        placeholder="Nhập tên hiển thị"
                        className="w-full rounded-xl border border-border/80 bg-background pl-10 pr-4 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Field>
                <FieldLabel htmlFor="profile-username">
                  Tên tài khoản
                </FieldLabel>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    id="profile-username"
                    value={profileData?.payload.username ?? ""}
                    disabled
                    readOnly
                    className="w-full rounded-xl border border-border/60 bg-muted/60 pl-10 pr-4 py-2.5 text-sm text-muted-foreground cursor-not-allowed outline-none"
                  />
                </div>
              </Field>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {updateProfileMutation.isPending ? (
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

        {/* Card 2: Đổi mật khẩu */}
        <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-border/60 pb-4">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <KeyRound className="size-5 text-orange-500" />
            </div>
            <div>
              <h2 className="text-base font-black text-foreground uppercase">
                Đổi mật khẩu
              </h2>
              <p className="text-xs text-muted-foreground">
                Nên sử dụng mật khẩu mạnh tối thiểu 6 ký tự
              </p>
            </div>
          </div>

          <form onSubmit={onChangePassword} className="mt-5 space-y-4">
            <Controller
              control={passwordForm.control}
              name="currentPassword"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="current-password">
                    Mật khẩu hiện tại <span className="text-destructive">*</span>
                  </FieldLabel>
                  <PasswordInput
                    {...field}
                    id="current-password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Nhập mật khẩu hiện tại"
                    autoComplete="current-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={passwordForm.control}
              name="newPassword"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="new-password">
                    Mật khẩu mới <span className="text-destructive">*</span>
                  </FieldLabel>
                  <PasswordInput
                    {...field}
                    id="new-password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Nhập mật khẩu mới"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={passwordForm.control}
              name="confirmPassword"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="confirm-password">
                    Xác nhận mật khẩu mới{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <PasswordInput
                    {...field}
                    id="confirm-password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Nhập lại mật khẩu mới"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="pt-2">
              <button
                type="submit"
                disabled={changePasswordMutation.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {changePasswordMutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Đang cập nhật...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="size-4" />
                    <span>Đổi mật khẩu</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </section>
  );
}
