import Image from "next/image";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { removeTransaction } from "@/features/transactions/actions";
import { TX_META, txSubtitle } from "@/features/transactions/transaction-meta";
import type { TransactionView } from "@/types";
import { formatTanggal } from "@/utils/date";

export function TransactionList({ items }: { items: TransactionView[] }) {
  if (items.length === 0) {
    return (
      <Card>
        <p className="py-8 text-center text-sm text-ink-soft">
          Belum ada transaksi. Tambahkan transaksi pertamamu.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-0">
      <ul className="divide-y divide-border">
        {items.map((t) => {
          const m = TX_META[t.type];
          return (
            <li key={t.id} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-variant">
              <Image src={m.img} alt="" width={36} height={36} className="size-9 shrink-0 object-contain" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  {t.description ?? txSubtitle(t)}
                </p>
                <p className="truncate text-xs text-ink-soft">
                  {txSubtitle(t)} • {formatTanggal(t.transactionDate)}
                </p>
              </div>
              <MoneyDisplay
                amount={t.type === "EXPENSE" ? -t.amount : t.amount}
                tone={m.tone}
                signed={t.type === "INCOME"}
                className="text-sm"
              />
              <div className="flex items-center">
                <Link
                  href={`/transactions/${t.id}/edit`}
                  aria-label="Ubah transaksi"
                  className="rounded-md p-2 text-ink-soft transition hover:bg-background hover:text-ink"
                >
                  <Pencil className="size-4" />
                </Link>
                <form action={removeTransaction}>
                  <input type="hidden" name="id" value={t.id} />
                  <button
                    type="submit"
                    aria-label="Hapus transaksi"
                    className="rounded-md p-2 text-ink-soft transition hover:bg-expense/10 hover:text-expense"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
