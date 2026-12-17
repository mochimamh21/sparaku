import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-border bg-surface p-5 shadow-[0_8px_30px_rgba(15,23,42,0.045)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
