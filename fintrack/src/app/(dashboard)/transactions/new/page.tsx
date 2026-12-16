import { connection } from "next/server";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { TransactionForm } from "@/features/transactions/components/TransactionForm";
import { getCategoryOptions, getWalletOptions } from "@/lib/data";
import { todayJakarta } from "@/utils/date";

// Request-time: default tanggal "hari ini" dihitung saat kunjungan.
export const instant = false;

export default async function NewTransactionPage() {
  await connection();
  const [wallets, categories] = await Promise.all([
    getWalletOptions(),
    getCategoryOptions(),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Tambah Transaksi" description="Catat pemasukan, pengeluaran, atau transfer." />
      <Card>
        <TransactionForm wallets={wallets} categories={categories} defaultDate={todayJakarta()} />
      </Card>
    </div>
  );
}
