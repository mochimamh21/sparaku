"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";
import { navItems } from "./nav-items";

// Bottom tab bar untuk layar kecil: hanya halaman yang sudah siap.
export function MobileNav() {
  const pathname = usePathname();
  const items = navItems.filter((i) => i.ready);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-border bg-surface lg:hidden">
      {items.map(({ label, href, icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-semibold",
              active ? "text-primary" : "text-ink-soft",
            )}
          >
            <Image src={icon} alt="" width={20} height={20} className={cn("size-5 object-contain", !active && "opacity-80")} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
