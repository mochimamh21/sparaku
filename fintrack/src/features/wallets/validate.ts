import type { WalletInput, WalletType } from "@/types";
import { WALLET_TYPES } from "./wallet-meta";

// Validasi + parse field wallet dari FormData. Dipakai saveWallet & onboarding
// agar aturan (jenis sah, saldo awal >= 0 sesuai DDL) tidak terduplikasi.
export function parseWalletForm(
  formData: FormData,
): { input: WalletInput } | { fieldErrors: Record<string, string> } {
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
  return { input: { name, type, openingBalance } };
}
