import Image from "next/image";
import { Card } from "@/components/ui/Card";

// Layout halaman auth: kartu terpusat + merek. Terpisah dari layout dashboard.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <Image
            src="/assets/branding/fintrack-brand-mascot.png"
            alt=""
            width={32}
            height={32}
            className="size-8"
            priority
          />
          <span className="text-xl font-bold text-ink">Sparáku</span>
        </div>
        <Card className="flex flex-col gap-5">{children}</Card>
      </div>
    </div>
  );
}
