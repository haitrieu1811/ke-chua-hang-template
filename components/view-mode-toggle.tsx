"use client";

import * as React from "react";
import { LayoutGrid, Table2 } from "lucide-react";

import { cn } from "@/lib/utils";

export enum ViewMode {
  TABLE = "table",
  GRID = "grid",
}

export function useViewMode(
  storageKey: string,
  defaultMode: ViewMode = ViewMode.TABLE,
) {
  const [viewMode, setViewModeState] = React.useState<ViewMode>(defaultMode);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved === ViewMode.GRID || saved === ViewMode.TABLE) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setViewModeState(saved);
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [storageKey]);

  const setViewMode = React.useCallback(
    (mode: ViewMode) => {
      setViewModeState(mode);
      try {
        window.localStorage.setItem(storageKey, mode);
      } catch {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }
    },
    [storageKey],
  );

  return [viewMode, setViewMode] as const;
}

interface ViewModeToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
  className?: string;
}

export default function ViewModeToggle({
  value,
  onChange,
  className,
}: ViewModeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Chế độ hiển thị danh sách"
      className={cn(
        "inline-flex items-center rounded-xl border border-border/80 bg-muted/50 p-0.5",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(ViewMode.TABLE)}
        aria-pressed={value === ViewMode.TABLE}
        title="Hiển thị dạng bảng"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer",
          value === ViewMode.TABLE
            ? "bg-background text-foreground shadow-2xs"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Table2 className="size-3.5" />
        <span className="hidden sm:inline">Bảng</span>
      </button>
      <button
        type="button"
        onClick={() => onChange(ViewMode.GRID)}
        aria-pressed={value === ViewMode.GRID}
        title="Hiển thị dạng lưới"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer",
          value === ViewMode.GRID
            ? "bg-background text-foreground shadow-2xs"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <LayoutGrid className="size-3.5" />
        <span className="hidden sm:inline">Lưới</span>
      </button>
    </div>
  );
}
