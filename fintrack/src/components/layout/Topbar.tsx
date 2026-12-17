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
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
      <div className="md:hidden">
        <BrandLogo />
      </div>
      <div className="hidden md:block" />
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-ink">{name}</p>
          <p className="max-w-[12rem] truncate text-xs text-ink-soft">{email}</p>
        </div>
        <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
          {initial}
        </div>
        <form action={signOut}>
          <button
            type="submit"
            title="Keluar"
            aria-label="Keluar"
            className="flex size-9 items-center justify-center rounded-full text-ink-soft transition hover:bg-background hover:text-expense"
          >
            <LogOut className="size-4" />
          </button>
        </form>
      </div>
    </header>
  );
}
