"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Sparkles } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";

import {
  postCategoryApis,
  productCategoryApis,
} from "@/apis/category.api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { HttpError } from "@/lib/http";

const QuickCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Vui lòng nhập tên danh mục (Tiếng Việt)" })
    .max(120, { message: "Tên danh mục không được vượt quá 120 ký tự" }),
});

type QuickCategoryFormValues = z.infer<typeof QuickCategorySchema>;

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

type QuickCreateCategoryDialogProps = {
  type: "product" | "post";
  onCreated: (categoryId: number) => void;
};

export default function QuickCreateCategoryDialog({
  type,
  onCreated,
}: QuickCreateCategoryDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<QuickCategoryFormValues>({
    resolver: zodResolver(QuickCategorySchema),
    defaultValues: { name: "" },
  });

  const createMutation = useMutation({
    mutationFn: async (values: QuickCategoryFormValues) => {
      const viName = values.name.trim();
      const slug = `${toSlug(viName) || "danh-muc"}-${Date.now().toString().slice(-4)}`;

      let enName = viName;
      let zhName = viName;
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: viName }),
        });
        if (res.ok) {
          const translated = (await res.json()) as {
            en?: { name?: string };
            zh?: { name?: string };
          };
          if (translated.en?.name) enName = translated.en.name;
          if (translated.zh?.name) zhName = translated.zh.name;
        }
      } catch {
        // Dùng tên tiếng Việt nếu dịch lỗi
      }

      const body = {
        slug,
        isActive: true,
        translations: [
          { languageId: "vi", name: viName },
          { languageId: "en", name: enName },
          { languageId: "zh", name: zhName },
        ],
      };

      return type === "product"
        ? productCategoryApis.create(body)
        : postCategoryApis.create(body);
    },
    onSuccess: (res) => {
      const createdId = res.payload.id;
      queryClient.invalidateQueries({
        queryKey:
          type === "product"
            ? ["product-categories-select"]
            : ["post-categories-select"],
      });
      queryClient.invalidateQueries({
        queryKey:
          type === "product"
            ? ["product-categories"]
            : ["post-categories"],
      });
      toast.add({
        title:
          type === "product"
            ? "Đã tạo danh mục sản phẩm mới"
            : "Đã tạo danh mục bài viết mới",
        type: "success",
      });
      form.reset({ name: "" });
      setOpen(false);
      onCreated(createdId);
    },
    onError: (error) => {
      if (error instanceof HttpError) {
        setServerError(
          typeof error.payload?.message === "string"
            ? error.payload.message
            : "Tạo danh mục thất bại",
        );
      } else {
        setServerError("Không thể kết nối máy chủ");
      }
    },
  });

  const handleSave = form.handleSubmit((values) => {
    setServerError(null);
    createMutation.mutate(values);
  });

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setServerError(null);
          form.reset({ name: "" });
          setOpen(true);
        }}
        className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
      >
        <Plus className="size-3.5" />
        <span>Thêm nhanh</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-black uppercase">
              {type === "product"
                ? "Thêm nhanh danh mục sản phẩm"
                : "Thêm nhanh danh mục bài viết"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-1">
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
                    Tên danh mục (Tiếng Việt){" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <input
                    {...field}
                    autoFocus
                    aria-invalid={fieldState.invalid}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSave();
                      }
                    }}
                    placeholder={
                      type === "product"
                        ? "VD: Kệ Selective tải trọng nặng"
                        : "VD: Kinh nghiệm thiết kế kho"
                    }
                    className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <Sparkles className="size-3.5 text-orange-500 shrink-0 mt-0.5" />
              <span>
                Hệ thống sẽ tự động dịch sang Tiếng Anh &amp; Tiếng Trung và
                chọn sẵn danh mục này cho bạn.
              </span>
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-border/80 bg-card px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => handleSave()}
                disabled={createMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {createMutation.isPending && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                <span>Tạo danh mục</span>
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
