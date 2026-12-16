"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import type { WalletInput, WalletType } from "@/types";
import { archiveWallet, createWallet, updateWallet } from "@/lib/data";
import { WALLET_TYPES } from "./wallet-meta";

export interface WalletFormState {
  fieldErrors?: Record<string, string>;
}

export async function saveWallet(
  _prev: WalletFormState,
  formData: FormData,
): Promise<WalletFormState> {
  const fieldErrors: Record<string, string> = {};

  const name = String(formData.get("name") ?? "").trim();
  if (!name) fieldErrors.name = "Nama wajib diisi.";

  const type = String(formData.get("type") ?? "") as WalletType;
  if (!WALLET_TYPES.includes(type)) fieldErrors.type = "Jenis tidak sah.";

  // Saldo awal tidak boleh negatif (DDL: check opening_balance >= 0).
  const openingBalance = Number(formData.get("openingBalance"));
  if (!Number.isFinite(openingBalance) || openingBalance < 0) {
    fieldErrors.openingBalance = "Saldo awal tidak boleh negatif.";
  }

  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const input: WalletInput = { name, type, openingBalance };
  const id = String(formData.get("id") ?? "");
  if (id) await updateWallet(id, input);
  else await createWallet(input);

  redirect("/wallets");
}

export async function archiveWalletAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (id) await archiveWallet(id);
  refresh();
}
