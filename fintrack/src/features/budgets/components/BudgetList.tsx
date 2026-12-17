import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { deleteBudgetAction } from "@/features/budgets/actions";
import type { BudgetStatus, BudgetView } from "@/types";
import { cn } from "@/utils/cn";
import { formatIDR } from "@/utils/format";

const STATUS: Record<BudgetStatus, { label: string; bar: string; text: string }> = {
  aman: { label: "Aman", bar: "bg-income", text: "text-income" },
  mendekati: { label: "Mendekati batas", bar: "bg-warning", text: "text-warning" },
  melewati: { label: "Melewati batas", bar: "bg-expense", text: "text-expense" },
};

function BudgetCard({ b }: { b: BudgetView }) {
  const s = STATUS[b.status];
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium text-ink">{b.name}</p>
          <p className="truncate text-xs text-ink-soft">{b.categoryName ?? "Tanpa kategori"}</p>
        </div>
        <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold", `${s.text}`, "bg-background")}>
          {s.label}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-background">
        <div className={cn("h-full rounded-full", s.bar)} style={{ width: `${Math.min(100, b.percent)}%` }} />
      </div>

      <div className="flex items-baseline justify-between text-sm">
        <span className={cn("font-semibold", s.text)}>{b.percent}%</span>
        <span className="text-ink-soft">
          {formatIDR(b.spent)} / {formatIDR(b.amountLimit)}
        </span>
      </div>
      <p className="text-xs text-ink-soft">
        {b.remaining >= 0 ? "Sisa " : "Lebih "}
        <MoneyDisplay
          amount={Math.abs(b.remaining)}
          tone={b.remaining < 0 ? "expense" : "default"}
          className="text-xs"
        />
      </p>

      <div className="mt-1 flex items-center gap-2 border-t border-border pt-3">
        <Link
          href={`/budgets/${b.id}/edit`}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-ink-soft transition hover:bg-background hover:text-ink"
        >
          <Pencil className="size-4" /> Ubah
        </Link>
        <form action={deleteBudgetAction} className="ml-auto">
          <input type="hidden" name="id" value={b.id} />
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-ink-soft transition hover:bg-expense/10 hover:text-expense"
          >
            <Trash2 className="size-4" /> Hapus
          </button>
        </form>
      </div>
    </Card>
  );
}

export function BudgetList({ items }: { items: BudgetView[] }) {
  const totalLimit = items.reduce((s, b) => s + b.amountLimit, 0);
  const totalSpent = items.reduce((s, b) => s + b.spent, 0);

  if (items.length === 0) {
    return (
      <Card className="py-10 text-center text-sm text-ink-soft">
        Belum ada budget untuk periode ini.
      </Card>
    );
  }

  return (
    <>
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-ink-soft">Total budget</p>
          <MoneyDisplay amount={totalLimit} className="text-lg" />
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-soft">Total pemakaian</p>
          <MoneyDisplay amount={totalSpent} tone={totalSpent > totalLimit ? "expense" : "default"} className="text-lg" />
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((b) => (
          <BudgetCard key={b.id} b={b} />
        ))}
      </div>
    </>
  );
}
