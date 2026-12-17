import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/features/auth/actions";
import { BrandLogo } from "./BrandLogo";

export async function Topbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const email = user?.email ?? "";
  const meta = user?.user_metadata ?? {};
  const name =
    (meta.full_name as string) || (meta.name as string) || email.split("@")[0] || "Pengguna";
  const initial = (name[0] ?? "P").toUpperCase();

  return (
    <header className="flex h-[72px] items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      <div className="lg:hidden">
        <BrandLogo />
      </div>
      <div className="hidden lg:block" />
      <div className="flex items-center gap-3">
        <div className="flex min-h-[44px] items-center gap-3 rounded-full border border-border bg-surface py-1 pl-1 pr-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-on-primary-container">
            {initial}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-semibold leading-tight text-ink">{name}</span>
            <span className="block max-w-[12rem] truncate text-xs leading-tight text-ink-soft">{email}</span>
          </span>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            title="Keluar"
            aria-label="Keluar"
            className="flex size-11 items-center justify-center rounded-md border border-border bg-surface text-ink-soft transition-colors hover:bg-surface-variant hover:text-expense focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <LogOut className="size-5" />
          </button>
        </form>
      </div>
    </header>
  );
}
