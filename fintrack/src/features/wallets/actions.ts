"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { archiveWallet, createWallet, updateWallet } from "@/lib/data";
import { parseWalletForm } from "./validate";

export interface WalletFormState {
  fieldErrors?: Record<string, string>;
}

export async function saveWallet(
  _prev: WalletFormState,
  formData: FormData,
): Promise<WalletFormState> {
  const parsed = parseWalletForm(formData);
  if ("fieldErrors" in parsed) return parsed;

  const input = parsed.input;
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
