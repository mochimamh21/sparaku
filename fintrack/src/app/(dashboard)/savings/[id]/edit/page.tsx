import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { SavingsGoalForm } from "@/features/savings/components/SavingsGoalForm";
import { getSavingsGoalForEdit } from "@/lib/data";

export const instant = false;

export default async function EditSavingsGoalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const goal = await getSavingsGoalForEdit(id);
  if (!goal) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Ubah Target" description="Perbarui nama, target, tenggat, atau ikon." />
      <Card>
        <SavingsGoalForm goal={goal} />
      </Card>
    </div>
  );
}
