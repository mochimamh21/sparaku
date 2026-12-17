import { connection } from "next/server";
import { Download } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { SummaryCards } from "@/features/dashboard/components/SummaryCards";
import { ExpenseBreakdown } from "@/features/reports/components/ExpenseBreakdown";
import { getReport } from "@/lib/data";
import { currentMonthRange } from "@/utils/date";

export const instant = false;

const field =
  "rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
// Tanggal valid "YYYY-MM-DD" saja; input lain diabaikan (pakai default).
const date = (v: string | string[] | undefined) =>
  /^\d{4}-\d{2}-\d{2}$/.test(one(v) ?? "") ? (one(v) as string) : undefined;

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const sp = await searchParams;
  const month = currentMonthRange();
  let start = date(sp.start) ?? month.start;
  let end = date(sp.end) ?? month.end;
  if (start > end) [start, end] = [end, start]; // normalkan rentang terbalik

  const report = await getReport(start, end);
  const exportHref = `/reports/export?start=${start}&end=${end}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan"
        description="Ringkasan arus kas dan pengeluaran pada rentang tanggal."
      />

      <Card>
        <form method="get" className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-ink-soft" htmlFor="start">Dari tanggal</label>
            <input id="start" name="start" type="date" defaultValue={start} className={field} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-ink-soft" htmlFor="end">Sampai tanggal</label>
            <input id="end" name="end" type="date" defaultValue={end} className={field} />
          </div>
          <Button type="submit">Terapkan</Button>
          <a href={exportHref} className={buttonClass("ghost") + " ml-auto"}>
            <Download className="size-4" /> Ekspor CSV
          </a>
        </form>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCards income={report.income} expense={report.expense} net={report.net} />
      </div>

      <ExpenseBreakdown items={report.expenseByCategory} />
    </div>
  );
}
