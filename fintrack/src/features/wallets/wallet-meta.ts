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

// Ikon Asset (ilustrasi) untuk daftar/kartu wallet.
export const TYPE_IMG: Record<WalletType, string> = {
  CASH: "/assets/icons/14_uang_tunai.png",
  BANK: "/assets/icons/15_rekening_bank.png",
  E_WALLET: "/assets/icons/16_e_wallet.png",
  OTHER: "/assets/icons/05_dompet.png",
};
