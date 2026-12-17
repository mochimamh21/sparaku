"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import type { ContributionInput, SavingsGoalInput } from "@/types";
import {
  addContribution,
  createSavingsGoal,
  deleteSavingsGoal,
  updateSavingsGoal,
} from "@/lib/data";

export interface SavingsFormState {
  fieldErrors?: Record<string, string>;
}

export async function saveSavingsGoal(
  _prev: SavingsFormState,
  formData: FormData,
): Promise<SavingsFormState> {
  const fieldErrors: Record<string, string> = {};

  const name = String(formData.get("name") ?? "").trim();
  if (!name) fieldErrors.name = "Nama wajib diisi.";

  const targetAmount = Number(formData.get("targetAmount"));
  if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
    fieldErrors.targetAmount = "Target harus lebih dari 0.";
  }

  const rawDate = String(formData.get("targetDate") ?? "").trim();
  if (rawDate && !/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    fieldErrors.targetDate = "Tanggal tidak sah.";
  }

  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const rawIcon = String(formData.get("icon") ?? "").trim();
  const input: SavingsGoalInput = {
    name,
    targetAmount,
    targetDate: rawDate || null,
    icon: rawIcon || null,
  };

  const id = String(formData.get("id") ?? "");
  if (id) await updateSavingsGoal(id, input);
  else await createSavingsGoal(input);

  redirect("/savings");
}

export interface ContributionState {
  error?: string;
}

export async function addContributionAction(
  _prev: ContributionState,
  formData: FormData,
): Promise<ContributionState> {
  const goalId = String(formData.get("goalId") ?? "");
  if (!goalId) return { error: "Target tidak ditemukan." };

  const amount = Number(formData.get("amount"));
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Nominal kontribusi harus lebih dari 0." };
  }

  const note = String(formData.get("note") ?? "").trim();
  const input: ContributionInput = { goalId, amount, note: note || null };
  await addContribution(input);
  refresh();
  return {};
}

export async function deleteSavingsGoalAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (id) await deleteSavingsGoal(id);
  redirect("/savings");
}
