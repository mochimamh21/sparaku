import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  ghost: "border border-border bg-surface text-ink hover:bg-background",
  danger: "text-expense hover:bg-expense/10",
};

// Dipakai pada <button> dan (lewat buttonClass) pada <Link> agar tautan aksi
// tampil identik tanpa membungkus Link dalam komponen.
export function buttonClass(variant: keyof typeof variants = "primary", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-60",
    variants[variant],
    className,
  );
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof variants }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}
