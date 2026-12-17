import Image from "next/image";
import Link from "next/link";

// Lockup merek: maskot Sparáku + wordmark, tautan ke dashboard.
// alt="" karena dekoratif di samping teks "Sparáku" (hindari ganda bagi pembaca layar).
export function BrandLogo() {
  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-2 rounded-md transition-opacity hover:opacity-80"
    >
      <Image
        src="/assets/icons/01_logo_sparaku.png"
        alt=""
        width={28}
        height={28}
        className="size-7 object-contain"
        priority
      />
      <span className="text-lg font-bold text-ink">Sparáku</span>
    </Link>
  );
}
