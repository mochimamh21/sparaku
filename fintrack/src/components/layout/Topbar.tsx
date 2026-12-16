import { BrandLogo } from "./BrandLogo";

// Pengguna dummy untuk fase tanpa auth. Saat Supabase Auth masuk, nama & avatar
// diambil dari sesi terverifikasi di server.
const DUMMY_USER = { name: "Imam", initial: "I" };

export function Topbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
      <div className="md:hidden">
        <BrandLogo />
      </div>
      <div className="hidden md:block" />
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-semibold text-ink">{DUMMY_USER.name}</p>
          <p className="text-xs text-ink-soft">Data contoh</p>
        </div>
        <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
          {DUMMY_USER.initial}
        </div>
      </div>
    </header>
  );
}
