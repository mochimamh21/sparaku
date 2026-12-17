import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { BudgetForm } from "@/features/budgets/components/BudgetForm";
import { getBudgetForEdit, getCategoryOptions } from "@/lib/data";
import { currentMonthRange } from "@/utils/date";

// Dirender saat request: bergantung pada params dan store yang bisa berubah.
export const instant = false;

export default async function EditBudgetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [budget, allCategories] = await Promise.all([
    getBudgetForEdit(id),
    getCategoryOptions(),
  ]);
  if (!budget) notFound();
  const categories = allCategories.filter((c) => c.type === "EXPENSE");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Ubah Budget" description="Perbarui kategori, periode, atau batas." />
      <Card>
        <BudgetForm
          categories={categories}
          budget={budget}
          defaultMonth={currentMonthRange().start.slice(0, 7)}
        />
      </Card>
    </div>
  );
}
