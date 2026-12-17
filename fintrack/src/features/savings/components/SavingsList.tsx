import Image from "next/image";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { buttonClass } from "@/components/ui/Button";
import { savingsIcon } from "@/features/savings/savings-meta";
import { formatTanggal } from "@/utils/date";
import { formatIDR } from "@/utils/format";
import type { SavingsGoalView } from "@/types";

export function SavingsList({ goals }: { goals: SavingsGoalView[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {goals.map((g) => {
        const barPct = Math.min(100, g.percent);
        const reached = g.saved >= g.targetAmount;
        return (
          <Card key={g.id} className="flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Image src={savingsIcon(g.icon)} alt="" width={44} height={44} className="size-11 shrink-0 object-contain" />
                <div className="min-w-0">
                  <h2 className="truncate font-bold text-ink">{g.name}</h2>
                  <p className="text-xs text-ink-soft">
                    {g.targetDate ? `Tenggat: ${formatTanggal(g.targetDate)}` : "Tanpa tenggat"}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-primary-container px-2 py-1 text-xs font-semibold tabular-nums text-on-primary-container">
                {g.percent}%
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-xl font-bold tabular-nums text-ink">{formatIDR(g.saved)}</p>
              <p className="text-xs tabular-nums text-ink-soft">
                Target {formatIDR(g.targetAmount)}
                {reached ? " · Tercapai 🎉" : ` · Kurang ${formatIDR(g.remaining)}`}
              </p>
              <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-surface-variant">
                <div className="h-full rounded-full bg-primary" style={{ width: `${barPct}%` }} />
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-border pt-3">
              <Link href={`/savings/${g.id}`} className={buttonClass("primary", "flex-1")}>
                Tambah kontribusi
              </Link>
              <Link
                href={`/savings/${g.id}/edit`}
                aria-label={`Ubah ${g.name}`}
                className="flex size-10 items-center justify-center rounded-md border border-border text-ink-soft transition hover:bg-surface-variant hover:text-ink"
              >
                <Pencil className="size-4" />
              </Link>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
