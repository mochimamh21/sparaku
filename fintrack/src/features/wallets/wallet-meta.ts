import { Landmark, PiggyBank, Smartphone, Wallet, type LucideIcon } from "lucide-react";
import type { WalletType } from "@/types";

// Satu sumber label/ikon jenis wallet, dipakai dashboard, halaman wallet, & form.
export const WALLET_TYPES: WalletType[] = ["CASH", "BANK", "E_WALLET", "OTHER"];

export const TYPE_LABEL: Record<WalletType, string> = {
  CASH: "Tunai",
  BANK: "Bank",
  E_WALLET: "E-Wallet",
  OTHER: "Lainnya",
};

export const TYPE_ICON: Record<WalletType, LucideIcon> = {
  CASH: Wallet,
  BANK: Landmark,
  E_WALLET: Smartphone,
  OTHER: PiggyBank,
};
