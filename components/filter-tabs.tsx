"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface FilterTabItem<T extends string = string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  count?: number;
}

export interface FilterTabsProps<T extends string = string> {
  items: readonly FilterTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: "boxed" | "plain";
  className?: string;
}

export default function FilterTabs<T extends string = string>({
  items,
  value,
  onChange,
  variant = "boxed",
  className,
}: FilterTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex flex-wrap items-center justify-center gap-1.5",
        variant === "boxed" &&
          "rounded-2xl border border-border/80 bg-card p-1.5 shadow-2xs",
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer select-none",
              isActive
                ? "bg-primary text-primary-foreground shadow-xs font-bold"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {item.icon && <span className="shrink-0">{item.icon}</span>}
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs font-bold leading-none",
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
