import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { TX_META, txSubtitle } from "@/features/transactions/transaction-meta";
import { formatTanggal } from "@/utils/date";
import type { TransactionView } from "@/types";

export function RecentTransactions({ items }: { items: TransactionView[] }) {
  return (
    <Card className="h-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink">Transaksi Terbaru</h2>
          <p className="text-sm text-ink-soft">Aktivitas terakhir di semua wallet</p>
        </div>
        <Link href="/transactions" className="text-sm font-semibold text-primary hover:underline">
          Lihat semua
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="mt-6 text-center text-sm text-ink-soft">
          Belum ada transaksi. Tambahkan transaksi pertamamu.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {items.map((t) => {
            const m = TX_META[t.type];
            return (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <Image src={m.img} alt="" width={36} height={36} className="size-9 shrink-0 object-contain" />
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
