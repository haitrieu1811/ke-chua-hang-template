import { format, formatDistanceToNow, isValid, isYesterday } from "date-fns";
import { vi } from "date-fns/locale";

function parseDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return isValid(d) ? d : null;
}

/**
 * Hiển thị thời gian tương đối bằng tiếng Việt (VD: "2 giờ trước", "Hôm qua", "3 ngày trước")
 */
export function formatRelativeTime(
  value: string | Date | null | undefined,
): string {
  const date = parseDate(value);
  if (!date) return "—";

  if (isYesterday(date)) {
    return "Hôm qua";
  }

  return formatDistanceToNow(date, {
    addSuffix: true,
    locale: vi,
  }).replace(/^khoảng\s+/i, "");
}

/**
 * Hiển thị ngày giờ đầy đủ (VD: "18/12/2026 16:30") dùng cho tooltip / chi tiết
 */
export function formatFullDateTime(
  value: string | Date | null | undefined,
): string {
  const date = parseDate(value);
  if (!date) return "—";
  return format(date, "dd/MM/yyyy HH:mm", { locale: vi });
}
