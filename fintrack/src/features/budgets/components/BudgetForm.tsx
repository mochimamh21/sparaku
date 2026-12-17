"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { saveBudget, type BudgetFormState } from "@/features/budgets/actions";
import type { Budget, Category } from "@/types";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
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
  // Tautkan input ke pesan error-nya agar pembaca layar mengumumkannya.
  const inv = (k: string) =>
    err[k] ? ({ "aria-invalid": true, "aria-describedby": `${k}-err` } as const) : undefined;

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
          {...inv("name")}
        />
        {err.name && <p id="name-err" role="alert" className={errCls}>{err.name}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="categoryId">Kategori (pengeluaran)</label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={budget?.categoryId ?? ""}
            className={field}
            {...inv("categoryId")}
          >
            <option value="">— pilih —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {err.categoryId && <p id="categoryId-err" role="alert" className={errCls}>{err.categoryId}</p>}
        </div>
        <div>
          <label className={labelCls} htmlFor="month">Periode (bulan)</label>
          <input
            id="month"
            name="month"
            type="month"
            defaultValue={budget ? budget.startDate.slice(0, 7) : defaultMonth}
            className={field}
            {...inv("month")}
          />
          {err.month && <p id="month-err" role="alert" className={errCls}>{err.month}</p>}
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="amountLimit">Batas anggaran (Rp)</label>
        <CurrencyInput
          id="amountLimit"
          name="amountLimit"
          defaultValue={budget?.amountLimit}
          className={field}
          {...inv("amountLimit")}
        />
        {err.amountLimit && <p id="amountLimit-err" role="alert" className={errCls}>{err.amountLimit}</p>}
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
