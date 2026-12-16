import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { TX_META, txSubtitle } from "@/features/transactions/transaction-meta";
import { cn } from "@/utils/cn";
import { formatTanggal } from "@/utils/date";
import type { TransactionView } from "@/types";

export function RecentTransactions({ items }: { items: TransactionView[] }) {
  return (
    <Card>
      <h2 className="text-lg font-bold text-ink">Transaksi Terbaru</h2>
      {items.length === 0 ? (
        <p className="mt-6 text-center text-sm text-ink-soft">
          Belum ada transaksi. Tambahkan transaksi pertamamu.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {items.map((t) => {
            const m = TX_META[t.type];
            const Icon = m.icon;
            return (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", m.wrap)}>
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {t.description ?? txSubtitle(t)}
                  </p>
                  <p className="truncate text-xs text-ink-soft">{txSubtitle(t)}</p>
                </div>
                <div className="text-right">
                  <MoneyDisplay
                    amount={t.type === "EXPENSE" ? -t.amount : t.amount}
                    tone={m.tone}
                    signed={t.type === "INCOME"}
                    className="block text-sm"
                  />
                  <p className="text-xs text-ink-soft">{formatTanggal(t.transactionDate)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
