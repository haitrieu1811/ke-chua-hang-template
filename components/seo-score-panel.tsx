"use client";

import * as React from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Globe,
  ImageIcon,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type SeoScorePanelProps = {
  type: "product" | "post";
  title: string;
  htmlContent: string;
  hasThumbnail: boolean;
  thumbnailUrl?: string | null;
  galleryCount?: number;
  hasCategory: boolean;
  hasEnTranslation: boolean;
  hasZhTranslation: boolean;
};

type CheckStatus = "pass" | "warn" | "fail";

type SeoCheckItem = {
  id: string;
  label: string;
  detail: string;
  status: CheckStatus;
  weight: number;
};

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

const toSlug = (text: string) =>
  normalizeText(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

export default function SeoScorePanel({
  type,
  title,
  htmlContent,
  hasThumbnail,
  thumbnailUrl,
  galleryCount = 0,
  hasCategory,
  hasEnTranslation,
  hasZhTranslation,
}: SeoScorePanelProps) {
  const [open, setOpen] = React.useState(false);
  const [focusKeyword, setFocusKeyword] = React.useState("");

  const analysis = React.useMemo(() => {
    const cleanTitle = title.trim();
    const plainText = stripHtml(htmlContent);
    const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const minWords = type === "post" ? 300 : 120;
    const goodWords = type === "post" ? 150 : 60;

    const hasHeading = /<h[23]\b/i.test(htmlContent);
    const hasInlineImage = /<img\b/i.test(htmlContent);
    const kw = normalizeText(focusKeyword);
    const normTitle = normalizeText(cleanTitle);
    const normContent = normalizeText(plainText);

    const checks: SeoCheckItem[] = [];

    // 1. Tiêu đề (20 điểm)
    if (cleanTitle.length >= 35 && cleanTitle.length <= 65) {
      checks.push({
        id: "title",
        label: "Độ dài tiêu đề tối ưu",
        detail: `${cleanTitle.length} ký tự (khuyến nghị 35–65 ký tự).`,
        status: "pass",
        weight: 20,
      });
    } else if (cleanTitle.length > 0) {
      checks.push({
        id: "title",
        label: "Độ dài tiêu đề chưa tối ưu",
        detail: `${cleanTitle.length} ký tự (nên nằm trong khoảng 35–65 ký tự để hiển thị đẹp trên Google).`,
        status: "warn",
        weight: 20,
      });
    } else {
      checks.push({
        id: "title",
        label: "Chưa nhập tiêu đề",
        detail: "Vui lòng nhập tiêu đề chính cho nội dung.",
        status: "fail",
        weight: 20,
      });
    }

    // 2. Độ dài nội dung (20 điểm)
    if (wordCount >= minWords) {
      checks.push({
        id: "content-length",
        label: "Độ dài nội dung đạt chuẩn SEO",
        detail: `${wordCount} từ (khuyến nghị ≥ ${minWords} từ).`,
        status: "pass",
        weight: 20,
      });
    } else if (wordCount >= goodWords) {
      checks.push({
        id: "content-length",
        label: "Nội dung hơi ngắn",
        detail: `${wordCount} từ (nên viết thêm đạt ≥ ${minWords} từ để tăng thứ hạng).`,
        status: "warn",
        weight: 20,
      });
    } else {
      checks.push({
        id: "content-length",
        label: "Nội dung quá ngắn",
        detail: `${wordCount} từ (cần tối thiểu ${minWords} từ mô tả chi tiết).`,
        status: "fail",
        weight: 20,
      });
    }

    // 3. Cấu trúc Heading H2/H3 (15 điểm)
    checks.push({
      id: "headings",
      label: hasHeading
        ? "Có thẻ tiêu đề phụ (H2 / H3)"
        : "Chưa có thẻ tiêu đề phụ (H2 / H3)",
      detail: hasHeading
        ? "Cấu trúc nội dung rõ ràng, dễ đọc cho người dùng và Google."
        : "Nên chia đoạn bằng thẻ H2 hoặc H3 trong trình soạn thảo.",
      status: hasHeading ? "pass" : "fail",
      weight: 15,
    });

    // 4. Hình ảnh đại diện & minh họa (15 điểm)
    if (hasThumbnail && (hasInlineImage || galleryCount > 0)) {
      checks.push({
        id: "images",
        label: "Đầy đủ ảnh đại diện & ảnh minh họa",
        detail:
          type === "product"
            ? `Đã có ảnh đại diện${galleryCount > 0 ? ` và ${galleryCount} ảnh chi tiết` : ""}${hasInlineImage ? " + ảnh trong mô tả" : ""}.`
            : "Đã có ảnh đại diện và ảnh minh họa trong bài viết.",
        status: "pass",
        weight: 15,
      });
    } else if (hasThumbnail) {
      checks.push({
        id: "images",
        label: "Đã có ảnh đại diện, thiếu ảnh minh họa",
        detail:
          type === "product"
            ? "Nên thêm danh sách ảnh chi tiết hoặc chèn ảnh vào mô tả."
            : "Nên chèn thêm ít nhất 1 ảnh minh họa vào nội dung bài viết.",
        status: "warn",
        weight: 15,
      });
    } else {
      checks.push({
        id: "images",
        label: "Chưa có ảnh đại diện",
        detail: "Cần tải lên ảnh đại diện để tăng tỷ lệ nhấp (CTR).",
        status: "fail",
        weight: 15,
      });
    }

    // 5. Danh mục (10 điểm)
    checks.push({
      id: "category",
      label: hasCategory ? "Đã phân loại danh mục" : "Chưa chọn danh mục",
      detail: hasCategory
        ? "Giúp cấu trúc liên kết nội bộ và bộ lọc tốt hơn."
        : "Hãy chọn 1 danh mục phù hợp.",
      status: hasCategory ? "pass" : "warn",
      weight: 10,
    });

    // 6. Từ khóa chính (10 điểm)
    if (!kw) {
      checks.push({
        id: "keyword",
        label: "Chưa nhập từ khóa chính (Focus Keyword)",
        detail: "Nhập từ khóa chính bên trên để kiểm tra độ chuẩn SEO.",
        status: "warn",
        weight: 10,
      });
    } else {
      const inTitle = normTitle.includes(kw);
      const inContent = normContent.includes(kw);
      if (inTitle && inContent) {
        checks.push({
          id: "keyword",
          label: "Từ khóa chính xuất hiện ở tiêu đề & nội dung",
          detail: `Từ khóa "${focusKeyword.trim()}" đã được phân bổ tốt.`,
          status: "pass",
          weight: 10,
        });
      } else if (inTitle || inContent) {
        checks.push({
          id: "keyword",
          label: "Từ khóa chính chưa đủ vị trí",
          detail: inTitle
            ? "Đã có ở tiêu đề, nên nhắc lại trong nội dung."
            : "Đã có trong nội dung, nên đưa vào tiêu đề.",
          status: "warn",
          weight: 10,
        });
      } else {
        checks.push({
          id: "keyword",
          label: "Chưa thấy từ khóa chính",
          detail: `Nên thêm "${focusKeyword.trim()}" vào tiêu đề và nội dung.`,
          status: "fail",
          weight: 10,
        });
      }
    }

    // 7. Đa ngôn ngữ (10 điểm)
    if (hasEnTranslation && hasZhTranslation) {
      checks.push({
        id: "i18n",
        label: "Đầy đủ đa ngôn ngữ (VI / EN / ZH)",
        detail: "Hỗ trợ SEO quốc tế trên cả 3 ngôn ngữ.",
        status: "pass",
        weight: 10,
      });
    } else {
      checks.push({
        id: "i18n",
        label: "Chưa dịch đủ Tiếng Anh / Tiếng Trung",
        detail: "Bấm nút 'Tự động dịch' hoặc hệ thống sẽ tự dịch khi lưu.",
        status: "warn",
        weight: 10,
      });
    }

    const score = Math.round(
      checks.reduce((acc, item) => {
        if (item.status === "pass") return acc + item.weight;
        if (item.status === "warn") return acc + item.weight * 0.5;
        return acc;
      }, 0),
    );

    return { score, checks, plainText, cleanTitle };
  }, [
    type,
    title,
    htmlContent,
    hasThumbnail,
    galleryCount,
    hasCategory,
    hasEnTranslation,
    hasZhTranslation,
    focusKeyword,
  ]);

  const scoreTone =
    analysis.score >= 80
      ? {
          badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
          bar: "bg-emerald-500",
          label: "Tốt",
        }
      : analysis.score >= 50
        ? {
            badge: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
            bar: "bg-amber-500",
            label: "Khá",
          }
        : {
            badge: "bg-destructive/15 text-destructive",
            bar: "bg-destructive",
            label: "Cần cải thiện",
          };

  const previewSlug = toSlug(analysis.cleanTitle || "tieu-de-mau");
  const previewPath = type === "product" ? "san-pham" : "bai-viet";
  const previewDesc =
    analysis.plainText.slice(0, 155) +
    (analysis.plainText.length > 155 ? "..." : "");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-linear-to-r from-primary/10 via-orange-500/5 to-card px-5 py-4 text-left shadow-sm ring-1 ring-primary/15 transition-all hover:border-primary hover:shadow-md cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs shrink-0 transition-transform group-hover:scale-105">
            <Sparkles className="size-5" />
          </div>
          <div>
            <p className="text-sm sm:text-base font-black text-foreground">
              Kiểm tra &amp; Chấm điểm SEO
            </p>
            <p className="text-xs text-muted-foreground">
              Nhấn để xem chi tiết điểm SEO, từ khóa chính và xem trước kết quả Google
            </p>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-black shadow-xs",
            scoreTone.badge,
          )}
        >
          {analysis.score}/100 · {scoreTone.label}
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto space-y-4">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center justify-between gap-3 pr-6">
              <span className="inline-flex items-center gap-2 text-base font-black uppercase tracking-wide text-foreground">
                <Sparkles className="size-4.5 text-primary" />
                <span>Chấm điểm SEO thời gian thực</span>
              </span>
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-black",
                  scoreTone.badge,
                )}
              >
                {analysis.score}/100 · {scoreTone.label}
              </span>
            </DialogTitle>
          </DialogHeader>

          {/* Thanh tiến trình điểm */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full transition-all duration-300", scoreTone.bar)}
              style={{ width: `${analysis.score}%` }}
            />
          </div>

          {/* Ô nhập từ khóa chính */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              value={focusKeyword}
              onChange={(e) => setFocusKeyword(e.target.value)}
              placeholder="Nhập từ khóa chính (Focus Keyword), VD: kệ selective kho lạnh..."
              className="w-full rounded-xl border border-border/80 bg-background pl-10 pr-4 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Xem trước Google SERP */}
          <div className="flex items-start justify-between gap-4 rounded-xl border border-border/80 bg-muted/20 p-4">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Globe className="size-3.5 text-primary shrink-0" />
                <span className="truncate">
                  https://giakekimphu.com/{previewPath}/{previewSlug}
                </span>
              </div>
              <p className="text-base font-semibold text-blue-700 dark:text-blue-400 line-clamp-1">
                {analysis.cleanTitle || "Tiêu đề hiển thị trên Google..."} | Kệ Kim Phú
              </p>
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {previewDesc ||
                  "Đoạn mô tả ngắn sẽ được trích tự động từ nội dung của bạn khi hiển thị trên kết quả tìm kiếm Google."}
              </p>
            </div>

            <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-border/80 bg-muted flex items-center justify-center">
              {thumbnailUrl ? (
                <Image
                  src={thumbnailUrl}
                  alt={analysis.cleanTitle || "Thumbnail preview"}
                  fill
                  unoptimized={thumbnailUrl.startsWith("blob:")}
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <ImageIcon className="size-6 text-muted-foreground/40" />
              )}
            </div>
          </div>

          {/* Danh sách tiêu chí */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {analysis.checks.map((item) => {
              const cardTone =
                item.status === "pass"
                  ? "border-emerald-500/30 bg-emerald-500/10"
                  : item.status === "warn"
                    ? "border-amber-500/35 bg-amber-500/10"
                    : "border-destructive/35 bg-destructive/10";

              const titleTone =
                item.status === "pass"
                  ? "text-emerald-800 dark:text-emerald-300"
                  : item.status === "warn"
                    ? "text-amber-800 dark:text-amber-300"
                    : "text-destructive";

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors",
                    cardTone,
                  )}
                >
                  {item.status === "pass" ? (
                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : item.status === "warn" ? (
                    <AlertCircle className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="size-4 text-destructive shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className={cn("text-xs font-bold", titleTone)}>
                      {item.label}
                    </p>
                    <p className="text-[11px] text-foreground/80 leading-snug mt-0.5">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
