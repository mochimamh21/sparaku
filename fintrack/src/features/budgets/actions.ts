"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import type { BudgetInput } from "@/types";
import {
  budgetExists,
  createBudget,
  deleteBudget,
  getCategoryOptions,
  updateBudget,
} from "@/lib/data";
import { monthBounds } from "@/utils/date";

export interface BudgetFormState {
  fieldErrors?: Record<string, string>;
}

export async function saveBudget(
  _prev: BudgetFormState,
  formData: FormData,
): Promise<BudgetFormState> {
  const fieldErrors: Record<string, string> = {};

  const name = String(formData.get("name") ?? "").trim();
  if (!name) fieldErrors.name = "Nama wajib diisi.";

  const amountLimit = Number(formData.get("amountLimit"));
  if (!Number.isFinite(amountLimit) || amountLimit <= 0) {
    fieldErrors.amountLimit = "Batas harus lebih dari 0.";
  }

  const month = String(formData.get("month") ?? "");
  if (!/^\d{4}-\d{2}$/.test(month)) fieldErrors.month = "Periode wajib dipilih.";

  const categoryId = String(formData.get("categoryId") ?? "");
  const expenseCats = (await getCategoryOptions()).filter((c) => c.type === "EXPENSE");
  if (!categoryId || !expenseCats.some((c) => c.id === categoryId)) {
    fieldErrors.categoryId = "Pilih kategori pengeluaran.";
  }

  const id = String(formData.get("id") ?? "");
  // Satu budget per kategori per periode (keputusan #5).
  if (!fieldErrors.month && !fieldErrors.categoryId) {
    const { start } = monthBounds(month);
    if (await budgetExists(categoryId, start, id || undefined)) {
      fieldErrors.categoryId = "Sudah ada budget untuk kategori ini di periode tersebut.";
    }
  }

  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const input: BudgetInput = { name, amountLimit, categoryId, month };
  if (id) await updateBudget(id, input);
  else await createBudget(input);

  redirect("/budgets");
}

export async function deleteBudgetAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (id) await deleteBudget(id);
  refresh();
}
