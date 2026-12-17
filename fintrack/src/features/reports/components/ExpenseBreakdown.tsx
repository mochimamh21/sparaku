import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { DEFAULT_COLOR } from "@/features/categories/category-meta";
import type { CategorySlice } from "@/types";

export function ExpenseBreakdown({ items }: { items: CategorySlice[] }) {
  if (items.length === 0) {
    return (
      <Card className="py-10 text-center text-sm text-ink-soft">
        Tidak ada pengeluaran pada rentang ini.
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-sm font-medium text-ink-soft">Pengeluaran per Kategori</h2>
      <ul className="flex flex-col gap-4">
        {items.map((c) => (
          <li key={c.categoryId ?? "none"} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="flex items-center gap-2 truncate text-ink">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: c.color ?? DEFAULT_COLOR }}
                />
                <span className="truncate">{c.name}</span>
              </span>
              <span className="shrink-0 text-ink-soft">
                <MoneyDisplay amount={c.total} className="text-sm" /> · {c.percent}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.min(100, c.percent)}%`, backgroundColor: c.color ?? DEFAULT_COLOR }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
