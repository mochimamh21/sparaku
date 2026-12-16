"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";
import { navItems } from "./nav-items";

// Bottom tab bar untuk layar kecil (DESIGN_SYSTEM: mobile navigation).
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-border bg-surface md:hidden">
      {navItems.map(({ label, href, icon: Icon, ready }) => {
        const active = pathname === href;
        const base =
          "flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium";
        if (!ready) {
          return (
            <span
              key={label}
              aria-disabled="true"
              className={cn(base, "text-ink-soft/50")}
            >
              <Icon className="size-5" />
              {label}
            </span>
          );
        }
        return (
          <Link
            key={label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(base, active ? "text-primary" : "text-ink-soft")}
          >
            <Icon className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
