import type { Transaction, Wallet } from "@/types";

// Satu-satunya definisi perhitungan saldo (ARCHITECTURE §3 butir 12:
// "Definisikan satu aturan bisnis dan gunakan konsisten pada semua halaman").
// Hanya transaksi aktif (deletedAt === null) yang dihitung — keputusan #1.

// Saldo wallet = opening_balance
//   + Σ INCOME masuk wallet  - Σ EXPENSE dari wallet
//   - Σ TRANSFER keluar       + Σ TRANSFER masuk
// (BUSINESS_LOGIC §5.2)
export function computeWalletBalance(
  wallet: Wallet,
  transactions: Transaction[],
): number {
  let balance = wallet.openingBalance;
  for (const t of transactions) {
    if (t.deletedAt !== null) continue;
    if (t.type === "INCOME" && t.walletId === wallet.id) balance += t.amount;
    else if (t.type === "EXPENSE" && t.walletId === wallet.id) balance -= t.amount;
    else if (t.type === "TRANSFER" && t.fromWalletId === wallet.id) balance -= t.amount;
    else if (t.type === "TRANSFER" && t.toWalletId === wallet.id) balance += t.amount;
  }
  return balance;
}

// Total saldo = jumlah saldo seluruh wallet aktif (BUSINESS_LOGIC §9).
export function computeTotalBalance(
  wallets: Wallet[],
  transactions: Transaction[],
): number {
  return wallets
    .filter((w) => !w.archived)
    .reduce((sum, w) => sum + computeWalletBalance(w, transactions), 0);
}

export interface PeriodSummary {
  income: number;
  expense: number;
  netCashFlow: number;
}

// Income/expense pada rentang [startDate, endDate] inklusif (YYYY-MM-DD).
// Transfer dikecualikan dari agregasi income/expense (BUSINESS_LOGIC §9).
export function computePeriodSummary(
  transactions: Transaction[],
  startDate: string,
  endDate: string,
): PeriodSummary {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.deletedAt !== null) continue;
    if (t.transactionDate < startDate || t.transactionDate > endDate) continue;
    if (t.type === "INCOME") income += t.amount;
    else if (t.type === "EXPENSE") expense += t.amount;
  }
  return { income, expense, netCashFlow: income - expense };
}
