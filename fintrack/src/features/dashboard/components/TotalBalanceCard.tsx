import Image from "next/image";
import { formatIDR } from "@/utils/format";

// Pakai <div> langsung, bukan <Card>: bg-primary akan bentrok dengan bg-surface
// bawaan Card (cn tak memakai tailwind-merge) sehingga teks putih jadi tak terlihat.
export function TotalBalanceCard({
  total,
  walletCount,
}: {
  total: number;
  walletCount: number;
}) {
  return (
    <div className="overflow-hidden rounded-card border border-primary bg-primary p-5 text-white shadow-sm">
      <div className="flex items-start justify-between">
        <span className="text-sm font-medium text-white/80">Total Saldo</span>
        {/* financial-growth (09_ASSETS): aksen pertumbuhan/saldo, transparan */}
        <Image
          src="/assets/dashboard/financial-growth.png"
          alt=""
          width={56}
          height={56}
          className="pointer-events-none -mr-1 -mt-1 size-14"
        />
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums">{formatIDR(total)}</p>
      <p className="mt-1 text-xs text-white/70">{walletCount} wallet aktif</p>
    </div>
  );
}
