import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { SavingsGoalForm } from "@/features/savings/components/SavingsGoalForm";

export default function NewSavingsGoalPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Buat Target" description="Tetapkan nama, target nominal, dan tenggat (opsional)." />
      <Card>
        <SavingsGoalForm />
      </Card>
    </div>
  );
}
