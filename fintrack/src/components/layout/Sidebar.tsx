"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";
import { navItems } from "./nav-items";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-[252px] shrink-0 flex-col justify-between border-r border-border bg-surface p-5 lg:flex">
      <div className="flex flex-col gap-6">
        {/* Brand */}
        <Link
          href="/dashboard"
          className="flex items-center gap-3 rounded-md px-2 py-1 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Image src="/assets/icons/01_logo_sparaku.png" alt="" width={40} height={40} className="size-10 object-contain" priority />
          <span className="flex flex-col leading-none">
            <span className="text-lg font-bold text-ink">Sparáku</span>
            <span className="mt-0.5 text-[11px] font-medium text-ink-soft">Keuangan Pribadi</span>
          </span>
        </Link>

        {/* Navigasi */}
        <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
          {navItems.map(({ label, href, icon, ready }) => {
            if (!ready) {
              return (
                <span
                  key={label}
                  aria-disabled="true"
                  className="flex min-h-[44px] items-center justify-between rounded-md px-3 py-2 text-sm font-semibold text-ink-soft/60"
                >
                  <span className="flex items-center gap-3">
                    <Image src={icon} alt="" width={20} height={20} className="size-5 object-contain opacity-50" />
                    {label}
                  </span>
                  <span className="rounded-full bg-surface-variant px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
                    Segera
                  </span>
                </span>
              );
            }
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[44px] items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-primary-container text-on-primary-container"
                    : "text-ink-soft hover:bg-surface-variant hover:text-ink",
                )}
              >
                <Image src={icon} alt="" width={20} height={20} className="size-5 object-contain" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
