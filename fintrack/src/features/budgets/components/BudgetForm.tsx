"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { saveBudget, type BudgetFormState } from "@/features/budgets/actions";
import type { Budget, Category } from "@/types";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary";
const labelCls = "mb-1 block text-sm font-medium text-ink";
const errCls = "mt-1 text-xs text-expense";

export function BudgetForm({
  categories,
  budget,
  defaultMonth,
}: {
  categories: Category[]; // hanya kategori EXPENSE
  budget?: Budget;
  defaultMonth: string; // "YYYY-MM" dihitung di server
}) {
  const [state, action, pending] = useActionState<BudgetFormState, FormData>(
    saveBudget,
    {},
  );
  const err = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-5">
      {budget && <input type="hidden" name="id" value={budget.id} />}

      <div>
        <label className={labelCls} htmlFor="name">Nama budget</label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={budget?.name ?? ""}
          placeholder="mis. Makan bulanan"
          className={field}
        />
        {err.name && <p className={errCls}>{err.name}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="categoryId">Kategori (pengeluaran)</label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={budget?.categoryId ?? ""}
            className={field}
          >
            <option value="">— pilih —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {err.categoryId && <p className={errCls}>{err.categoryId}</p>}
        </div>
        <div>
          <label className={labelCls} htmlFor="month">Periode (bulan)</label>
          <input
            id="month"
            name="month"
            type="month"
            defaultValue={budget ? budget.startDate.slice(0, 7) : defaultMonth}
            className={field}
          />
          {err.month && <p className={errCls}>{err.month}</p>}
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="amountLimit">Batas anggaran (Rp)</label>
        <input
          id="amountLimit"
          name="amountLimit"
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          defaultValue={budget?.amountLimit ?? ""}
          className={field}
        />
        {err.amountLimit && <p className={errCls}>{err.amountLimit}</p>}
      </div>

      <div className="flex items-center gap-2 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
        <Link href="/budgets" className={buttonClass("ghost")}>Batal</Link>
      </div>
    </form>
  );
}
