import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { deleteCategoryAction } from "@/features/categories/actions";
import { iconFor, DEFAULT_COLOR } from "@/features/categories/category-meta";
import type { Category, CategoryType } from "@/types";

function Row({ c }: { c: Category }) {
  const Icon = iconFor(c.icon);
  const color = c.color ?? DEFAULT_COLOR;
  return (
    <li className="flex items-center gap-3 py-3">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-full"
        style={{ color, backgroundColor: `${color}1a` }}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{c.name}</span>
      {c.isSystem ? (
        <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
          Sistem
        </span>
      ) : (
        <div className="flex items-center">
          <Link
            href={`/categories/${c.id}/edit`}
            aria-label="Ubah kategori"
            className="rounded-md p-2 text-ink-soft transition hover:bg-background hover:text-ink"
          >
            <Pencil className="size-4" />
          </Link>
          <form action={deleteCategoryAction}>
            <input type="hidden" name="id" value={c.id} />
            <button
              type="submit"
              aria-label="Hapus kategori"
              className="rounded-md p-2 text-ink-soft transition hover:bg-expense/10 hover:text-expense"
            >
              <Trash2 className="size-4" />
            </button>
          </form>
        </div>
      )}
    </li>
  );
}

function Section({ title, items }: { title: string; items: Category[] }) {
  if (items.length === 0) return null;
  return (
    <Card>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{title}</h2>
      <ul className="mt-2 divide-y divide-border">
        {items.map((c) => (
          <Row key={c.id} c={c} />
        ))}
      </ul>
    </Card>
  );
}

export function CategoryList({ items }: { items: Category[] }) {
  const byType = (t: CategoryType) => items.filter((c) => c.type === t);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Section title="Pemasukan" items={byType("INCOME")} />
      <Section title="Pengeluaran" items={byType("EXPENSE")} />
    </div>
  );
}
