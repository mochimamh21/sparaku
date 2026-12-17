import Link from "next/link";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { BudgetList } from "@/features/budgets/components/BudgetList";
import { getBudgets } from "@/lib/data";
import { currentMonthRange } from "@/utils/date";

export const instant = false;

const field =
  "rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export default async function BudgetsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const sp = await searchParams;
  const month = one(sp.month) ?? currentMonthRange().start.slice(0, 7);
  const items = await getBudgets(month);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budget"
        description="Anggaran pengeluaran per kategori, per bulan."
        actions={
          <Link href="/budgets/new" className={buttonClass("primary")}>
            <Plus className="size-4" /> Tambah
          </Link>
        }
      />

      <Card>
        <form method="get" className="flex flex-wrap items-center gap-2">
          <label className="text-sm text-ink-soft" htmlFor="month">Periode</label>
          <input id="month" name="month" type="month" defaultValue={month} className={field} />
          <Button type="submit">Terapkan</Button>
        </form>
      </Card>

      <BudgetList items={items} />
    </div>
  );
}
