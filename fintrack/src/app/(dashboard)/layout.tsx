import { Suspense } from "react";
import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

// Application shell untuk semua halaman setelah login (PAGE_LAYOUT §2).
export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar membaca sesi (dinamis) → render saat request, shell tetap statis. */}
        <Suspense fallback={<div className="h-[72px] border-b border-border bg-surface" />}>
          <Topbar />
        </Suspense>
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          {children}
        </main>
        <MobileNav />
      </div>
    </div>
  );
}
