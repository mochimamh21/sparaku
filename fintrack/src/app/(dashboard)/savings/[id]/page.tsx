import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { ContributionForm } from "@/features/savings/components/ContributionForm";
import { deleteSavingsGoalAction } from "@/features/savings/actions";
import { savingsIcon } from "@/features/savings/savings-meta";
import { getSavingsGoalDetail } from "@/lib/data";
import { formatTanggal } from "@/utils/date";
import { formatIDR } from "@/utils/format";

export const instant = false;

export default async function SavingsGoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getSavingsGoalDetail(id);
  if (!detail) notFound();

  const { goal, contributions } = detail;
  const barPct = Math.min(100, goal.percent);
  const reached = goal.saved >= goal.targetAmount;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title={goal.name}
        description={goal.targetDate ? `Tenggat: ${formatTanggal(goal.targetDate)}` : "Tanpa tenggat"}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href={`/savings/${goal.id}/edit`}
              aria-label="Ubah target"
              className="flex size-10 items-center justify-center rounded-md border border-border text-ink-soft transition hover:bg-surface-variant hover:text-ink"
            >
              <Pencil className="size-4" />
            </Link>
            <form action={deleteSavingsGoalAction}>
              <input type="hidden" name="id" value={goal.id} />
              <button
                type="submit"
                aria-label="Hapus target"
                className="flex size-10 items-center justify-center rounded-md border border-border text-ink-soft transition hover:bg-expense/10 hover:text-expense"
              >
                <Trash2 className="size-4" />
              </button>
            </form>
          </div>
        }
      />

      <Card className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <Image src={savingsIcon(goal.icon)} alt="" width={56} height={56} className="size-14 object-contain" />
          <div>
            <p className="text-2xl font-bold tabular-nums text-ink">{formatIDR(goal.saved)}</p>
            <p className="text-sm tabular-nums text-ink-soft">
              Target {formatIDR(goal.targetAmount)}
              {reached ? " · Tercapai 🎉" : ` · Kurang ${formatIDR(goal.remaining)}`}
            </p>
          </div>
          <span className="ml-auto rounded-md bg-primary-container px-3 py-1 text-sm font-semibold tabular-nums text-on-primary-container">
            {goal.percent}%
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-variant">
          <div className="h-full rounded-full bg-primary" style={{ width: `${barPct}%` }} />
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-bold text-ink">Tambah Kontribusi</h2>
        <ContributionForm goalId={goal.id} />
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-ink">Riwayat Kontribusi</h2>
        {contributions.length === 0 ? (
          <p className="mt-4 text-sm text-ink-soft">Belum ada kontribusi.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {contributions.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{c.note ?? "Kontribusi"}</p>
                  <p className="text-xs text-ink-soft">{formatTanggal(c.date)}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-income">
                  +{formatIDR(c.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
