import { connection } from "next/server";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { BudgetForm } from "@/features/budgets/components/BudgetForm";
import { getCategoryOptions } from "@/lib/data";
import { currentMonthRange } from "@/utils/date";

// Request-time: default periode = bulan berjalan.
export const instant = false;

export default async function NewBudgetPage() {
  await connection();
  const categories = (await getCategoryOptions()).filter((c) => c.type === "EXPENSE");
  const defaultMonth = currentMonthRange().start.slice(0, 7);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Tambah Budget" description="Tetapkan batas pengeluaran untuk satu kategori per bulan." />
      <Card>
        <BudgetForm categories={categories} defaultMonth={defaultMonth} />
      </Card>
    </div>
  );
}
