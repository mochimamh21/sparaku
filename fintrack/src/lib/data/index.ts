import type {
  CashFlowPoint,
  Category,
  CategoryInput,
  DashboardSummary,
  Transaction,
  TransactionInput,
  TransactionView,
  Wallet,
  WalletInput,
  WalletWithBalance,
} from "@/types";
import { currentMonthRange, lastMonths, todayJakarta } from "@/utils/date";
import {
  computePeriodSummary,
  computeTotalBalance,
  computeWalletBalance,
} from "./balance";
import {
  categories,
  newCategoryId,
  newTransactionId,
  newWalletId,
  transactions,
  wallets,
} from "./fixtures";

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

export async function getWalletForEdit(id: string): Promise<Wallet | null> {
  return wallets.find((w) => w.id === id && !w.archived) ?? null;
}

export async function createWallet(input: WalletInput): Promise<void> {
  wallets.push({
    id: newWalletId(),
    currency: "IDR",
    archived: false,
    createdAt: todayJakarta(),
    ...input,
  });
}

export async function updateWallet(id: string, input: WalletInput): Promise<void> {
  const i = wallets.findIndex((w) => w.id === id && !w.archived);
  if (i !== -1) wallets[i] = { ...wallets[i], ...input };
}

// Arsip = soft delete untuk wallet: dikecualikan dari saldo & daftar aktif.
export async function archiveWallet(id: string): Promise<void> {
  const w = wallets.find((w) => w.id === id);
  if (w) w.archived = true;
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

// Daftar kategori untuk halaman Kategori: income dulu, lalu urut nama.
export async function getCategories(): Promise<Category[]> {
  return categories
    .slice()
    .sort(
      (a, b) =>
        a.type.localeCompare(b.type) || a.name.localeCompare(b.name, "id"),
    );
}

export async function getCategoryForEdit(id: string): Promise<Category | null> {
  return categories.find((c) => c.id === id) ?? null;
}

export async function createCategory(input: CategoryInput): Promise<void> {
  categories.push({ id: newCategoryId(), isSystem: false, ...input });
}

// Hanya kategori buatan pengguna yang bisa diubah (DATABASE_DESIGN §4.3).
export async function updateCategory(id: string, input: CategoryInput): Promise<void> {
  const i = categories.findIndex((c) => c.id === id && !c.isSystem);
  if (i !== -1) categories[i] = { ...categories[i], ...input };
}

// Hapus kategori pengguna; transaksi yang memakainya jadi tanpa kategori
// (keputusan #3: income/expense boleh tanpa kategori) — seperti FK on delete set null.
export async function deleteCategory(id: string): Promise<void> {
  const i = categories.findIndex((c) => c.id === id && !c.isSystem);
  if (i === -1) return;
  categories.splice(i, 1);
  for (const t of transactions) {
    if (t.categoryId === id) t.categoryId = null;
  }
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
