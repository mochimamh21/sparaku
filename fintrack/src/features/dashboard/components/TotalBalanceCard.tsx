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
    <Card className="flex h-full flex-col justify-between gap-4 sm:col-span-2 xl:col-span-1">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-semibold text-ink-soft">Total Saldo Semua Wallet</span>
        <Image
          src="/assets/icons/52_kekayaan_bersih.png"
          alt=""
          width={40}
          height={40}
          className="pointer-events-none size-10 object-contain"
        />
      </div>
      <div>
        <p className="text-3xl font-bold tabular-nums text-ink">{formatIDR(total)}</p>
        <p className="mt-2 border-t border-border pt-3 text-xs text-ink-soft">
          {walletCount} wallet aktif
        </p>
      </div>
    </Card>
  );
}
