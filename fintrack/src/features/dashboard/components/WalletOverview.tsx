import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { TYPE_IMG, TYPE_LABEL } from "@/features/wallets/wallet-meta";
import type { WalletWithBalance } from "@/types";

export function WalletOverview({ wallets }: { wallets: WalletWithBalance[] }) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">Wallet</h2>
        <Link href="/wallets" className="text-sm font-semibold text-primary hover:underline">
          Lihat semua
        </Link>
      </div>
      <ul className="mt-4 space-y-3">
        {wallets.map((w) => {
          return (
            <li key={w.id} className="flex items-center gap-3">
              <Image src={TYPE_IMG[w.type]} alt="" width={36} height={36} className="size-9 shrink-0 object-contain" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{w.name}</p>
                <p className="text-xs text-ink-soft">{TYPE_LABEL[w.type]}</p>
              </div>
              <MoneyDisplay amount={w.balance} tone="auto" className="text-sm" />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
