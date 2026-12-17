import type {
  Budget,
  BudgetInput,
  BudgetView,
  CashFlowPoint,
  Category,
  CategoryInput,
  CategorySlice,
  DashboardSummary,
  ReportData,
  Transaction,
  TransactionFilter,
  TransactionInput,
  TransactionView,
  Wallet,
  WalletInput,
  WalletWithBalance,
} from "@/types";
import { currentMonthRange, lastMonths, monthBounds, todayJakarta } from "@/utils/date";
import {
  computePeriodSummary,
  computeTotalBalance,
  computeWalletBalance,
} from "./balance";
import {
  budgets,
  categories,
  newBudgetId,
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
const categoryColor = (id: string | null) =>
  categories.find((c) => c.id === id)?.color ?? null;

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

function matchesFilter(t: Transaction, f: TransactionFilter): boolean {
  if (f.type && t.type !== f.type) return false;
  if (f.categoryId && t.categoryId !== f.categoryId) return false;
  if (f.month && !t.transactionDate.startsWith(f.month)) return false;
  if (f.walletId && ![t.walletId, t.fromWalletId, t.toWalletId].includes(f.walletId)) return false;
  if (f.q && !(t.description ?? "").toLowerCase().includes(f.q.toLowerCase())) return false;
  return true;
}

export async function getTransactions(
  filter: TransactionFilter = {},
): Promise<TransactionView[]> {
  return activeSorted()
    .filter((t) => matchesFilter(t, filter))
    .map(toView);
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

// Transaksi aktif pada rentang tanggal [start, end] inklusif (tanggal transaksi,
// bukan created-at — BUSINESS_LOGIC §10.2). Untuk ekspor CSV laporan.
export async function getTransactionsBetween(
  start: string,
  end: string,
): Promise<TransactionView[]> {
  return activeSorted()
    .filter((t) => t.transactionDate >= start && t.transactionDate <= end)
    .map(toView);
}

// Laporan pada rentang [start, end] inklusif. Income/expense/net dari
// computePeriodSummary (transfer dikecualikan), breakdown = Σ EXPENSE per kategori.
// Keduanya memakai himpunan transaksi yang sama, jadi total breakdown = expense
// ringkasan (BUSINESS_LOGIC §10.2 rekonsiliasi).
export async function getReport(start: string, end: string): Promise<ReportData> {
  const p = computePeriodSummary(transactions, start, end);
  const byId = new Map<string | null, number>();
  for (const t of transactions) {
    if (
      t.deletedAt === null &&
      t.type === "EXPENSE" &&
      t.transactionDate >= start &&
      t.transactionDate <= end
    ) {
      byId.set(t.categoryId, (byId.get(t.categoryId) ?? 0) + t.amount);
    }
  }
  const expenseByCategory: CategorySlice[] = [...byId.entries()]
    .map(([categoryId, total]) => ({
      categoryId,
      name: categoryName(categoryId) ?? "Tanpa kategori",
      color: categoryColor(categoryId),
      total,
      percent: p.expense > 0 ? Math.round((total / p.expense) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);
  return { income: p.income, expense: p.expense, net: p.netCashFlow, expenseByCategory };
}

// shortcut: ambang "mendekati" 80% — tak ditetapkan BUSINESS_LOGIC (§8.2 hanya
// definisikan persen & over-budget). Jadikan konfigurasi bila produk minta angka lain.
const BUDGET_WARN = 0.8;

// Realisasi = Σ EXPENSE aktif pada kategori & periode budget (BUSINESS_LOGIC §8.2).
function budgetSpent(b: Budget): number {
  return transactions.reduce(
    (s, t) =>
      t.deletedAt === null &&
      t.type === "EXPENSE" &&
      t.categoryId === b.categoryId &&
      t.transactionDate >= b.startDate &&
      t.transactionDate <= b.endDate
        ? s + t.amount
        : s,
    0,
  );
}

function toBudgetView(b: Budget): BudgetView {
  const spent = budgetSpent(b);
  const percent = b.amountLimit > 0 ? Math.round((spent / b.amountLimit) * 100) : 0;
  const status =
    spent > b.amountLimit ? "melewati" : spent >= BUDGET_WARN * b.amountLimit ? "mendekati" : "aman";
  return {
    ...b,
    categoryName: categoryName(b.categoryId),
    spent,
    remaining: b.amountLimit - spent,
    percent,
    status,
  };
}

// Budget pada satu periode (default bulan berjalan), terurut realisasi tertinggi.
export async function getBudgets(month?: string): Promise<BudgetView[]> {
  const ym = month ?? currentMonthRange().start.slice(0, 7);
  return budgets
    .filter((b) => b.startDate.startsWith(ym))
    .map(toBudgetView)
    .sort((a, b) => b.percent - a.percent);
}

export async function getBudgetForEdit(id: string): Promise<Budget | null> {
  return budgets.find((b) => b.id === id) ?? null;
}

// true jika sudah ada budget untuk kategori+periode ini (keputusan #5), kecuali exceptId.
export async function budgetExists(
  categoryId: string,
  startDate: string,
  exceptId?: string,
): Promise<boolean> {
  return budgets.some(
    (b) => b.categoryId === categoryId && b.startDate === startDate && b.id !== exceptId,
  );
}

export async function createBudget(input: BudgetInput): Promise<void> {
  const { start, end } = monthBounds(input.month);
  budgets.push({
    id: newBudgetId(),
    name: input.name,
    amountLimit: input.amountLimit,
    period: "MONTHLY",
    startDate: start,
    endDate: end,
    categoryId: input.categoryId,
  });
}

export async function updateBudget(id: string, input: BudgetInput): Promise<void> {
  const i = budgets.findIndex((b) => b.id === id);
  if (i === -1) return;
  const { start, end } = monthBounds(input.month);
  budgets[i] = {
    ...budgets[i],
    name: input.name,
    amountLimit: input.amountLimit,
    categoryId: input.categoryId,
    startDate: start,
    endDate: end,
  };
}

export async function deleteBudget(id: string): Promise<void> {
  const i = budgets.findIndex((b) => b.id === id);
  if (i !== -1) budgets.splice(i, 1);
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
