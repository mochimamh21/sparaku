"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { addContributionAction, type ContributionState } from "@/features/savings/actions";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const labelCls = "mb-1 block text-sm font-medium text-ink";

export function ContributionForm({ goalId }: { goalId: string }) {
  const [state, action, pending] = useActionState<ContributionState, FormData>(
    addContributionAction,
    {},
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="goalId" value={goalId} />
      {state.error && (
        <p role="alert" className="rounded-lg bg-expense/10 px-3 py-2 text-sm text-expense">{state.error}</p>
      )}

      <div>
        <label className={labelCls} htmlFor="amount">Nominal kontribusi (Rp)</label>
        <CurrencyInput id="amount" name="amount" className={field} />
      </div>

      <div>
        <label className={labelCls} htmlFor="note">Catatan (opsional)</label>
        <input id="note" name="note" type="text" className={field} placeholder="mis. sisa gaji bulan ini" />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan…" : "Tambah kontribusi"}
      </Button>
    </form>
  );
}
