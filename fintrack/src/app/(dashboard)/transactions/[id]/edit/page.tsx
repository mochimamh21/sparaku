import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { TransactionForm } from "@/features/transactions/components/TransactionForm";
import { getCategoryOptions, getTransaction, getWalletOptions } from "@/lib/data";

// Dirender saat request: bergantung pada params dan store yang bisa berubah.
export const instant = false;

export default async function EditTransactionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [transaction, wallets, categories] = await Promise.all([
    getTransaction(id),
    getWalletOptions(),
    getCategoryOptions(),
  ]);
  if (!transaction) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Ubah Transaksi" description="Perbarui detail transaksi." />
      <Card>
        <TransactionForm
          wallets={wallets}
          categories={categories}
          transaction={transaction}
          defaultDate={transaction.transactionDate}
        />
      </Card>
    </div>
  );
}
