import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { formatIDR } from "@/utils/format";

export function TotalBalanceCard({
  total,
  walletCount,
}: {
  total: number;
  walletCount: number;
}) {
  return (
    <Card className="overflow-hidden border-primary bg-primary text-white">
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
    </Card>
  );
}
