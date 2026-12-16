import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { TransactionType, TransactionView } from "@/types";

// Satu sumber tampilan baris transaksi, dipakai dashboard maupun daftar penuh.
export const TX_META: Record<
  TransactionType,
  { icon: LucideIcon; wrap: string; tone: "income" | "expense" | "transfer"; label: string }
> = {
  INCOME: { icon: ArrowDownLeft, wrap: "bg-income/10 text-income", tone: "income", label: "Pemasukan" },
  EXPENSE: { icon: ArrowUpRight, wrap: "bg-expense/10 text-expense", tone: "expense", label: "Pengeluaran" },
  TRANSFER: { icon: ArrowLeftRight, wrap: "bg-transfer/10 text-transfer", tone: "transfer", label: "Transfer" },
};

export function txSubtitle(t: TransactionView): string {
  if (t.type === "TRANSFER") return `${t.walletName ?? "?"} → ${t.toWalletName ?? "?"}`;
  return `${t.categoryName ?? "Tanpa kategori"} • ${t.walletName ?? "?"}`;
}
