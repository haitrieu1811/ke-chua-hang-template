"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type NumberInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange"
> & {
  value: string | number | null | undefined;
  onChange: (rawValue: string) => void;
};

const formatWithCommas = (val: string | number | null | undefined) => {
  if (val === null || val === undefined || val === "") return "";
  const digits = String(val).replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export default function NumberInput({
  value,
  onChange,
  className,
  ...props
}: NumberInputProps) {
  const displayValue = formatWithCommas(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawDigits = e.target.value.replace(/\D/g, "");
    onChange(rawDigits);
  };

  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      value={displayValue}
      onChange={handleChange}
      className={cn(
        "w-full rounded-xl border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20",
        className,
      )}
    />
  );
}
