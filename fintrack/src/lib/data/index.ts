import type {
  CashFlowPoint,
  Category,
  DashboardSummary,
  Transaction,
  TransactionInput,
  TransactionView,
  Wallet,
  WalletWithBalance,
} from "@/types";
import { currentMonthRange, lastMonths } from "@/utils/date";
import {
  computePeriodSummary,
  computeTotalBalance,
  computeWalletBalance,
} from "./balance";
import { categories, newTransactionId, transactions, wallets } from "./fixtures";

/*
  Service layer — satu-satunya pintu data untuk UI (FRONTEND §5 feature/service
  separation). Fungsi sengaja async agar signature-nya identik dengan versi
  Supabase nanti; saat itu, hanya isi file ini yang berubah (query user-scoped
  + RLS), sedangkan halaman yang memanggilnya tidak perlu disentuh.

  shortcut: tulis (create/update/delete) memutasi array in-memory fixtures.
  State hidup selama satu proses server dan reset saat restart; tidak dibagi
  antar worker. Cukup untuk fase dummy. Upgrade = Supabase (ganti isi file ini).
*/

const walletName = (id: string | null) =>
  wallets.find((w) => w.id === id)?.name ?? null;
const categoryName = (id: string | null) =>
  categories.find((c) => c.id === id)?.name ?? null;

function toView(t: Transaction): TransactionView {
  return {
    ...t,
    walletName: walletName(t.type === "TRANSFER" ? t.fromWalletId : t.walletId),
    toWalletName: t.type === "TRANSFER" ? walletName(t.toWalletId) : null,
    categoryName: categoryName(t.categoryId),
  };
}

const activeSorted = () =>
  transactions
    .filter((t) => t.deletedAt === null)
    .slice()
    .sort(
      (a, b) =>
        b.transactionDate.localeCompare(a.transactionDate) ||
        b.id.localeCompare(a.id),
    );

export async function getWallets(): Promise<WalletWithBalance[]> {
  return wallets
    .filter((w) => !w.archived)
    .map((w) => ({ ...w, balance: computeWalletBalance(w, transactions) }));
}

export async function getTransactions(): Promise<TransactionView[]> {
  return activeSorted().map(toView);
}

export async function getRecentTransactions(limit = 6): Promise<TransactionView[]> {
  return activeSorted().slice(0, limit).map(toView);
}

export async function getTransaction(id: string): Promise<Transaction | null> {
  return transactions.find((t) => t.id === id && t.deletedAt === null) ?? null;
}

// Pilihan untuk form. Kategori dikembalikan utuh; form menyaring per jenis.
export async function getWalletOptions(): Promise<Wallet[]> {
  return wallets.filter((w) => !w.archived);
}

export async function getCategoryOptions(): Promise<Category[]> {
  return categories.slice();
}

export async function createTransaction(input: TransactionInput): Promise<void> {
  transactions.push({ id: newTransactionId(), deletedAt: null, ...input });
}

export async function updateTransaction(
  id: string,
  input: TransactionInput,
): Promise<void> {
  const i = transactions.findIndex((t) => t.id === id && t.deletedAt === null);
  if (i !== -1) transactions[i] = { ...transactions[i], ...input };
}

// Soft delete (keputusan #1): tandai deletedAt, jangan hapus baris.
export async function deleteTransaction(id: string): Promise<void> {
  const t = transactions.find((t) => t.id === id);
  if (t) t.deletedAt = new Date().toISOString();
}

// Seri arus kas bersih per bulan (net = income - expense, transfer dikecualikan).
export async function getCashFlowSeries(months = 6): Promise<CashFlowPoint[]> {
  return lastMonths(months).map(({ start, end, short }) => {
    const p = computePeriodSummary(transactions, start, end);
    return { label: short, income: p.income, expense: p.expense, net: p.netCashFlow };
  });
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { start, end, label } = currentMonthRange();
  const period = computePeriodSummary(transactions, start, end);
  return {
    totalBalance: computeTotalBalance(wallets, transactions),
    income: period.income,
    expense: period.expense,
    netCashFlow: period.netCashFlow,
    periodLabel: label,
  };
}
