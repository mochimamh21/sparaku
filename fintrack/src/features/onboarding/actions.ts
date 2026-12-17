"use server";

import { redirect } from "next/navigation";
import { createWallet, markOnboardingComplete } from "@/lib/data";
import type { WalletFormState } from "@/features/wallets/actions";
import { parseWalletForm } from "@/features/wallets/validate";

// Buat wallet pertama lalu tandai onboarding selesai.
export async function createFirstWallet(
  _prev: WalletFormState,
  formData: FormData,
): Promise<WalletFormState> {
  const parsed = parseWalletForm(formData);
  if ("fieldErrors" in parsed) return parsed;

  await createWallet(parsed.input);
  await markOnboardingComplete();
  redirect("/dashboard");
}

// Lewati: tandai selesai tanpa membuat wallet.
export async function skipOnboarding(): Promise<void> {
  await markOnboardingComplete();
  redirect("/dashboard");
}
