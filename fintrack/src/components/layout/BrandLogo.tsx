import Image from "next/image";
import Link from "next/link";

// Lockup merek: maskot FinTrack + wordmark, tautan ke dashboard.
// alt="" karena dekoratif di samping teks "FinTrack" (hindari ganda bagi pembaca layar).
export function BrandLogo() {
  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-2 rounded-md transition-opacity hover:opacity-80"
    >
      <Image
        src="/assets/branding/fintrack-brand-mascot.png"
        alt=""
        width={28}
        height={28}
        className="size-7"
        priority
      />
      <span className="text-lg font-bold text-ink">FinTrack</span>
    </Link>
  );
}
