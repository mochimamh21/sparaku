import Link from "next/link";
import { connection } from "next/server";
import { Bell, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/features/auth/actions";
import { getNotifications } from "@/lib/data";
import { BrandLogo } from "./BrandLogo";

export async function Topbar() {
  // Topbar membaca sesi + waktu kini (notifikasi) → request-time, bukan prerender.
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // shortcut: hitung notifikasi tiap render topbar (data keuangan pribadi kecil).
  // Pindah ke count ringan/cache bila halaman terasa lambat.
  const { unreadCount } = await getNotifications();

  const email = user?.email ?? "";
  const meta = user?.user_metadata ?? {};
  const name =
    (meta.full_name as string) || (meta.name as string) || email.split("@")[0] || "Pengguna";
  const initial = (name[0] ?? "P").toUpperCase();
  // Foto profil dari provider (Google mengisi avatar_url/picture di user_metadata).
  const avatarUrl = (meta.avatar_url as string) || (meta.picture as string) || "";

  return (
    <header className="flex h-[72px] items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      <div className="lg:hidden">
        <BrandLogo />
      </div>
      <div className="hidden lg:block" />
      <div className="flex items-center gap-3">
        <Link
          href="/notifications"
          aria-label={unreadCount > 0 ? `Notifikasi (${unreadCount} belum dibaca)` : "Notifikasi"}
          className="relative flex size-11 items-center justify-center rounded-md border border-border bg-surface text-ink-soft transition-colors hover:bg-surface-variant hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Bell className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 inline-flex min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold tabular-nums text-white">
              {unreadCount}
            </span>
          )}
        </Link>
        <div className="flex min-h-[44px] items-center gap-3 rounded-full border border-border bg-surface py-1 pl-1 pr-3">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- avatar eksternal (Google), hindari config remotePatterns
            <img
              src={avatarUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="size-8 rounded-full object-cover"
            />
          ) : (
            <span className="flex size-8 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-on-primary-container">
              {initial}
            </span>
          )}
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
