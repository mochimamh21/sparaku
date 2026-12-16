import Link from "next/link";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import { TransactionList } from "@/features/transactions/components/TransactionList";
import { getTransactions } from "@/lib/data";

// Dirender saat request: membaca store transaksi yang bisa berubah.
export const instant = false;

export default async function TransactionsPage() {
  await connection();
  const items = await getTransactions();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transaksi"
        description={`${items.length} transaksi tercatat`}
        actions={
          <Link href="/transactions/new" className={buttonClass("primary")}>
            <Plus className="size-4" /> Tambah
          </Link>
        }
      />
      <TransactionList items={items} />
    </div>
  );
}
