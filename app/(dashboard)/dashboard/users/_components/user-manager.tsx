"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  Pencil,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  Trash2,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";

import authApis from "@/apis/auth.api";
import userApis, {
  type CreateUserBodyType,
  type UpdateUserBodyType,
  type UserItem,
  type UserRole,
} from "@/apis/user.api";
import PasswordInput from "@/components/password-input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { RoleName } from "@/constants/role";
import { useDebounce } from "@/hooks/use-debounce";
import { HttpError } from "@/lib/http";
import { cn } from "@/lib/utils";

const ROLE_LABELS: Record<RoleName, string> = {
  [RoleName.ADMIN]: "Quản trị viên (Admin)",
  [RoleName.MANAGER]: "Quản lý (Manager)",
};

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};

const UserFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Vui lòng nhập tên hiển thị" })
    .max(100, { message: "Tên hiển thị không được vượt quá 100 ký tự" }),
  username: z
    .string()
    .trim()
    .min(3, { message: "Tên tài khoản phải có ít nhất 3 ký tự" })
    .max(50, { message: "Tên tài khoản không được vượt quá 50 ký tự" }),
  role: z.enum(RoleName),
  password: z.string(),
});

type UserFormValues = z.infer<typeof UserFormSchema>;

const DEFAULT_FORM_VALUES: UserFormValues = {
  name: "",
  username: "",
  role: RoleName.MANAGER,
  password: "",
};

export default function UserManager() {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebounce(search, 350);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<UserItem | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<UserItem | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<UserFormValues>({
    resolver: zodResolver(UserFormSchema),
    defaultValues: DEFAULT_FORM_VALUES,
  });

  const { data: meData, isLoading: loadingMe } = useQuery({
    queryKey: ["dashboard-me"],
    queryFn: () => authApis.getProfile(),
    staleTime: 60 * 1000,
  });

  const currentUser = meData?.payload as
    | { id: number; username: string; name: string; role?: UserRole }
    | undefined;
  const isAdmin = currentUser?.role === RoleName.ADMIN;

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["dashboard-users", debouncedSearch],
    queryFn: () =>
      userApis.list({ search: debouncedSearch.trim() || undefined }),
    enabled: isAdmin,
    staleTime: 15 * 1000,
  });

  const users = data?.payload?.data ?? [];

  const openCreateDialog = () => {
    setEditingUser(null);
    setServerError(null);
    form.reset(DEFAULT_FORM_VALUES);
    setDialogOpen(true);
  };

  const openEditDialog = (user: UserItem) => {
    setEditingUser(user);
    setServerError(null);
    form.reset({
      name: user.name,
      username: user.username,
      role: user.role,
      password: "",
    });
    setDialogOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (values: UserFormValues) => {
      if (editingUser) {
        const body: UpdateUserBodyType = {
          name: values.name.trim(),
          role: values.role,
        };
        if (values.password.trim()) body.password = values.password;
        return userApis.update(editingUser.id, body);
      }
      const body: CreateUserBodyType = {
        name: values.name.trim(),
        username: values.username.trim(),
        password: values.password,
        role: values.role,
      };
      return userApis.create(body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-users"] });
      setDialogOpen(false);
      form.reset(DEFAULT_FORM_VALUES);
      toast.add({
        title: editingUser
          ? "Cập nhật tài khoản thành công"
          : "Tạo tài khoản mới thành công",
        type: "success",
      });
    },
    onError: (error) => {
      if (error instanceof HttpError) {
        const msg = Array.isArray(error.payload?.message)
          ? error.payload.message
              .map((m: { message: string }) => m.message)
              .join(", ")
          : error.payload?.message || "Lưu tài khoản thất bại";
        setServerError(msg);
      } else {
        setServerError("Không thể kết nối máy chủ");
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userApis.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-users"] });
      setDeleteTarget(null);
      toast.add({ title: "Đã xóa tài khoản", type: "success" });
    },
    onError: (error) => {
      const msg =
        error instanceof HttpError
          ? error.payload?.message || "Xóa tài khoản thất bại"
          : "Xóa tài khoản thất bại";
      toast.add({ title: msg, type: "error" });
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    if (!editingUser && values.password.length < 6) {
      form.setError("password", {
        message: "Mật khẩu phải có ít nhất 6 ký tự",
      });
      return;
    }
    if (editingUser && values.password.length > 0 && values.password.length < 6) {
      form.setError("password", {
        message: "Mật khẩu mới phải có ít nhất 6 ký tự",
      });
      return;
    }
    saveMutation.mutate(values);
  });

  if (loadingMe) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span>Đang kiểm tra quyền truy cập...</span>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center space-y-3">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-7" />
        </div>
        <h1 className="text-xl font-black text-foreground">
          Không có quyền truy cập
        </h1>
        <p className="text-sm text-muted-foreground">
          Chỉ tài khoản có vai trò <strong>ADMIN</strong> mới được phép xem và
          quản lý người dùng. Tài khoản <strong>MANAGER</strong> có toàn quyền
          với các chức năng khác ngoại trừ module người dùng.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
            Quản lý người dùng
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Phân quyền tài khoản quản trị (ADMIN toàn quyền, MANAGER toàn quyền
            trừ quản lý người dùng).
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDialog}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Thêm người dùng</span>
        </button>
      </div>

      {/* Tìm kiếm */}
      <div className="relative w-full sm:w-80">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên hoặc tài khoản..."
          className="w-full rounded-xl border border-border/80 bg-card pl-10 pr-10 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {isFetching ? (
          <Loader2 className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 animate-spin text-primary" />
        ) : (
          search.length > 0 && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Xóa từ khóa"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )
        )}
      </div>

      {/* Bảng danh sách */}
      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            <span>Đang tải danh sách người dùng...</span>
          </div>
        ) : users.length === 0 ? (
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Users />
              </EmptyMedia>
              <EmptyTitle>Không tìm thấy tài khoản nào</EmptyTitle>
              <EmptyDescription>
                Nhấn &quot;Thêm người dùng&quot; để tạo tài khoản quản trị mới.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/60 bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-bold">Người dùng</th>
                  <th className="px-5 py-3 font-bold">Tên đăng nhập</th>
                  <th className="px-5 py-3 font-bold">Vai trò</th>
                  <th className="px-5 py-3 font-bold">Ngày tạo</th>
                  <th className="px-5 py-3 font-bold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {users.map((item) => {
                  const isSelf = item.id === currentUser?.id;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-5 py-3.5 font-bold text-foreground">
                        <div className="flex items-center gap-2">
                          <span>{item.name}</span>
                          {isSelf && (
                            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                              Bạn
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground font-mono text-xs">
                        {item.username}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
                            item.role === RoleName.ADMIN
                              ? "bg-primary/15 text-primary"
                              : "bg-blue-500/10 text-blue-600 dark:text-blue-400",
                          )}
                        >
                          {item.role === RoleName.ADMIN ? (
                            <Shield className="size-3" />
                          ) : (
                            <UserCog className="size-3" />
                          )}
                          <span>{item.role}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditDialog(item)}
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors cursor-pointer"
                            title="Chỉnh sửa"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            title={
                              isSelf
                                ? "Không thể tự xóa tài khoản của bạn"
                                : "Xóa tài khoản"
                            }
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Dialog Tạo / Sửa với react-hook-form */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-black uppercase">
              {editingUser ? "Cập nhật người dùng" : "Thêm người dùng mới"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={onSubmit} className="space-y-4 pt-2" noValidate>
            {serverError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                {serverError}
              </div>
            )}

            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    Tên hiển thị <span className="text-destructive">*</span>
                  </FieldLabel>
                  <input
                    {...field}
                    aria-invalid={fieldState.invalid}
                    placeholder="VD: Nguyễn Văn A"
                    className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="username"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    Tên tài khoản <span className="text-destructive">*</span>
                  </FieldLabel>
                  <input
                    {...field}
                    disabled={Boolean(editingUser)}
                    aria-invalid={fieldState.invalid}
                    placeholder="VD: manager01"
                    className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="role"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    Vai trò <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Select
                    value={field.value}
                    onValueChange={(val) =>
                      field.onChange((val as RoleName) ?? RoleName.MANAGER)
                    }
                    disabled={editingUser?.id === currentUser?.id}
                  >
                    <SelectTrigger className="w-full rounded-xl">
                      <SelectValue>{ROLE_LABELS[field.value]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={RoleName.ADMIN}>
                        {ROLE_LABELS[RoleName.ADMIN]}
                      </SelectItem>
                      <SelectItem value={RoleName.MANAGER}>
                        {ROLE_LABELS[RoleName.MANAGER]}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    {editingUser
                      ? "Mật khẩu mới (để trống nếu không đổi)"
                      : "Mật khẩu"}{" "}
                    {!editingUser && <span className="text-destructive">*</span>}
                  </FieldLabel>
                  <PasswordInput
                    {...field}
                    aria-invalid={fieldState.invalid}
                    placeholder={
                      editingUser ? "Nhập mật khẩu mới..." : "Tối thiểu 6 ký tự"
                    }
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="rounded-xl border border-border/80 bg-card px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {saveMutation.isPending && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                <span>{editingUser ? "Lưu thay đổi" : "Tạo tài khoản"}</span>
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* AlertDialog xác nhận xóa */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold">
              Xác nhận xóa tài khoản
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Bạn có chắc chắn muốn xóa tài khoản{" "}
              <strong className="text-foreground">
                {deleteTarget?.name} ({deleteTarget?.username})
              </strong>
              ? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-sm font-semibold">
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-white hover:bg-destructive/90 text-sm font-bold"
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
