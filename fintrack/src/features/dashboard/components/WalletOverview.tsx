import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { TYPE_ICON, TYPE_LABEL } from "@/features/wallets/wallet-meta";
import type { WalletWithBalance } from "@/types";

export function WalletOverview({ wallets }: { wallets: WalletWithBalance[] }) {
  return (
    <Card>
      <h2 className="text-lg font-bold text-ink">Wallet</h2>
      <ul className="mt-4 space-y-3">
        {wallets.map((w) => {
          const Icon = TYPE_ICON[w.type];
          return (
            <li key={w.id} className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-ink-soft">
                <Icon className="size-4" />
              </span>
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
