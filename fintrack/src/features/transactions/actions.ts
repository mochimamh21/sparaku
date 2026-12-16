"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import type { TransactionInput, TransactionType } from "@/types";
import {
  createTransaction,
  getWalletOptions,
  updateTransaction,
  deleteTransaction,
} from "@/lib/data";

export interface TransactionFormState {
  fieldErrors?: Record<string, string>;
}

const TYPES: TransactionType[] = ["INCOME", "EXPENSE", "TRANSFER"];

// Normalkan + validasi FormData menjadi TransactionInput. Mengembalikan error
// per-field bila ada; negatif saldo TIDAK ditolak (keputusan #7, dibolehkan).
async function parseInput(
  formData: FormData,
): Promise<{ input: TransactionInput } | { fieldErrors: Record<string, string> }> {
  const fieldErrors: Record<string, string> = {};
  const type = String(formData.get("type") ?? "") as TransactionType;
  if (!TYPES.includes(type)) return { fieldErrors: { type: "Jenis tidak sah." } };

  const amount = Number(formData.get("amount"));
  if (!Number.isFinite(amount) || amount <= 0) {
    fieldErrors.amount = "Nominal harus lebih dari 0.";
  }

  const transactionDate = String(formData.get("transactionDate") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(transactionDate)) {
    fieldErrors.transactionDate = "Tanggal wajib diisi.";
  }

  const str = (k: string) => {
    const v = formData.get(k);
    return v == null || String(v).trim() === "" ? null : String(v);
  };
  const walletIds = new Set((await getWalletOptions()).map((w) => w.id));
  const description = str("description");

  const input: TransactionInput = {
    type,
    amount,
    transactionDate,
    walletId: null,
    fromWalletId: null,
    toWalletId: null,
    categoryId: null,
    description,
  };

  if (type === "TRANSFER") {
    const from = str("fromWalletId");
    const to = str("toWalletId");
    if (!from || !walletIds.has(from)) fieldErrors.fromWalletId = "Pilih wallet asal.";
    if (!to || !walletIds.has(to)) fieldErrors.toWalletId = "Pilih wallet tujuan.";
    if (from && to && from === to) fieldErrors.toWalletId = "Wallet tujuan harus berbeda.";
    input.fromWalletId = from;
    input.toWalletId = to;
  } else {
    const wallet = str("walletId");
    if (!wallet || !walletIds.has(wallet)) fieldErrors.walletId = "Pilih wallet.";
    input.walletId = wallet;
    input.categoryId = str("categoryId"); // boleh null (keputusan #3)
  }

  if (Object.keys(fieldErrors).length) return { fieldErrors };
  return { input };
}

export async function saveTransaction(
  _prev: TransactionFormState,
  formData: FormData,
): Promise<TransactionFormState> {
  const parsed = await parseInput(formData);
  if ("fieldErrors" in parsed) return parsed;

  const id = String(formData.get("id") ?? "");
  if (id) await updateTransaction(id, parsed.input);
  else await createTransaction(parsed.input);

  redirect("/transactions");
}

export async function removeTransaction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (id) await deleteTransaction(id);
  refresh();
}
