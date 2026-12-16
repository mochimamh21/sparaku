import { connection } from "next/server";
import { Landmark, PiggyBank, Smartphone, Wallet, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { getWallets } from "@/lib/data";
import type { WalletType } from "@/types";

export const instant = false;

const TYPE_LABEL: Record<WalletType, string> = {
  CASH: "Tunai",
  BANK: "Bank",
  E_WALLET: "E-Wallet",
  OTHER: "Lainnya",
};
const TYPE_ICON: Record<WalletType, LucideIcon> = {
  CASH: Wallet,
  BANK: Landmark,
  E_WALLET: Smartphone,
  OTHER: PiggyBank,
};

export default async function WalletsPage() {
  await connection();
  const wallets = await getWallets();
  const total = wallets.reduce((sum, w) => sum + w.balance, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Wallet" description={`${wallets.length} wallet aktif`} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {wallets.map((w) => {
          const Icon = TYPE_ICON[w.type];
          return (
            <Card key={w.id} className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background text-ink-soft">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-medium text-ink">{w.name}</p>
                  <p className="text-xs text-ink-soft">{TYPE_LABEL[w.type]}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-ink-soft">Saldo</p>
                <MoneyDisplay amount={w.balance} tone="auto" className="text-xl" />
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="flex items-center justify-between">
        <span className="text-sm font-medium text-ink-soft">Total Saldo</span>
        <MoneyDisplay amount={total} tone="auto" className="text-lg" />
      </Card>
    </div>
  );
}
