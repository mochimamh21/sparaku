import type {
  AppNotification,
  Budget,
  BudgetInput,
  BudgetStatus,
  BudgetView,
  CashFlowPoint,
  Category,
  CategoryInput,
  CategorySlice,
  Contribution,
  ContributionInput,
  DashboardSummary,
  NotificationFeed,
  ReportData,
  SavingsGoal,
  SavingsGoalDetail,
  SavingsGoalInput,
  SavingsGoalView,
  Transaction,
  TransactionFilter,
  TransactionInput,
  TransactionView,
  Wallet,
  WalletInput,
  WalletWithBalance,
} from "@/types";
import { currentMonthRange, lastMonths, monthBounds, todayJakarta } from "@/utils/date";
import { formatIDR } from "@/utils/format";
import { createClient } from "@/lib/supabase/server";
import {
  computePeriodSummary,
  computeTotalBalance,
  computeWalletBalance,
} from "./balance";

/*
  Service layer — satu-satunya pintu data untuk UI (FRONTEND §5). Semua query
  lewat Supabase PostgREST; RLS men-scope ke pengguna aktif (DATABASE_DESIGN §6),
  jadi read tak perlu filter user_id manual, tapi insert WAJIB mengisi user_id
  (policy with check). Business logic (saldo, periode) tetap di ./balance agar
  satu sumber kebenaran untuk semua halaman.

  shortcut: beberapa agregasi (saldo, laporan, cash flow) menarik baris transaksi
  lalu menghitung di JS — cukup untuk skala keuangan pribadi. Upgrade ke view/
  RPC SQL bila volume besar dan pola query sudah terukur (DATABASE_DESIGN §7).
*/

type DB = Awaited<ReturnType<typeof createClient>>;

const TX_COLS =
  "id,type,amount,transaction_date,wallet_id,from_wallet_id,to_wallet_id,category_id,description,deleted_at";
const WALLET_COLS = "id,name,type,opening_balance,currency,is_archived,created_at";
const CATEGORY_COLS = "id,name,type,icon,color,is_system";
const BUDGET_COLS = "id,name,amount_limit,period,start_date,end_date,category_id";
const SAVINGS_COLS = "id,name,target_amount,target_date,icon";

interface TxRow {
  id: string;
  type: Transaction["type"];
  amount: number | string;
  transaction_date: string;
  wallet_id: string | null;
  from_wallet_id: string | null;
  to_wallet_id: string | null;
  category_id: string | null;
  description: string | null;
  deleted_at: string | null;
}
interface WalletRow {
  id: string;
  name: string;
  type: Wallet["type"];
  opening_balance: number | string;
  currency: string;
  is_archived: boolean;
  created_at: string;
}
interface CategoryRow {
  id: string;
  name: string;
  type: Category["type"];
  icon: string | null;
  color: string | null;
  is_system: boolean;
}
interface BudgetRow {
  id: string;
  name: string;
  amount_limit: number | string;
  period: "MONTHLY";
  start_date: string;
  end_date: string;
  category_id: string;
}

const rowToTransaction = (r: TxRow): Transaction => ({
  id: r.id,
  type: r.type,
  amount: Number(r.amount),
  transactionDate: r.transaction_date,
  walletId: r.wallet_id,
  fromWalletId: r.from_wallet_id,
  toWalletId: r.to_wallet_id,
  categoryId: r.category_id,
  description: r.description,
  deletedAt: r.deleted_at,
});
const rowToWallet = (r: WalletRow): Wallet => ({
  id: r.id,
  name: r.name,
  type: r.type,
  openingBalance: Number(r.opening_balance),
  currency: "IDR",
  archived: r.is_archived,
  createdAt: r.created_at,
});
const rowToCategory = (r: CategoryRow): Category => ({
  id: r.id,
  name: r.name,
  type: r.type,
  icon: r.icon,
  color: r.color,
  isSystem: r.is_system,
});
const rowToBudget = (r: BudgetRow): Budget => ({
  id: r.id,
  name: r.name,
  amountLimit: Number(r.amount_limit),
  period: "MONTHLY",
  startDate: r.start_date,
  endDate: r.end_date,
  categoryId: r.category_id,
});

interface SavingsGoalRow {
  id: string;
  name: string;
  target_amount: number | string;
  target_date: string | null;
  icon: string | null;
}
const rowToSavingsGoal = (r: SavingsGoalRow): SavingsGoal => ({
  id: r.id,
  name: r.name,
  targetAmount: Number(r.target_amount),
  targetDate: r.target_date,
  icon: r.icon,
});

// Lempar bila query gagal, agar halaman menampilkan error alih-alih data salah.
function ok<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? ([] as unknown as T)) as T;
}

async function requireUserId(supabase: DB): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Sesi pengguna tidak ditemukan.");
  return data.user.id;
}

// Peta id→nama wallet dan id→{nama,warna} kategori, untuk menyusun *View di JS.
async function nameMaps(supabase: DB) {
  const [w, c] = await Promise.all([
    supabase.from("wallets").select("id,name"),
    supabase.from("categories").select("id,name,color"),
  ]);
  const wallet = new Map<string, string>((ok(w) as { id: string; name: string }[]).map((r) => [r.id, r.name]));
  const category = new Map<string, { name: string; color: string | null }>(
    (ok(c) as { id: string; name: string; color: string | null }[]).map((r) => [r.id, { name: r.name, color: r.color }]),
  );
  return { wallet, category };
}

type Maps = Awaited<ReturnType<typeof nameMaps>>;

function toView(t: Transaction, maps: Maps): TransactionView {
  const srcId = t.type === "TRANSFER" ? t.fromWalletId : t.walletId;
  return {
    ...t,
    walletName: (srcId && maps.wallet.get(srcId)) || null,
    toWalletName: t.type === "TRANSFER" ? (t.toWalletId && maps.wallet.get(t.toWalletId)) || null : null,
    categoryName: (t.categoryId && maps.category.get(t.categoryId)?.name) || null,
  };
}

async function activeTransactionsBetween(supabase: DB, start: string, end: string): Promise<Transaction[]> {
  const res = await supabase
    .from("transactions")
    .select(TX_COLS)
    .is("deleted_at", null)
    .gte("transaction_date", start)
    .lte("transaction_date", end);
  return (ok(res) as TxRow[]).map(rowToTransaction);
}

// ---------------- Wallets ----------------

export async function getWallets(): Promise<WalletWithBalance[]> {
  const supabase = await createClient();
  const [wRes, tRes] = await Promise.all([
    supabase.from("wallets").select(WALLET_COLS).eq("is_archived", false).order("name"),
    supabase.from("transactions").select(TX_COLS).is("deleted_at", null),
  ]);
  const wallets = (ok(wRes) as WalletRow[]).map(rowToWallet);
  const txs = (ok(tRes) as TxRow[]).map(rowToTransaction);
  return wallets.map((w) => ({ ...w, balance: computeWalletBalance(w, txs) }));
}

export async function getWalletForEdit(id: string): Promise<Wallet | null> {
  const supabase = await createClient();
  const res = await supabase
    .from("wallets")
    .select(WALLET_COLS)
    .eq("id", id)
    .eq("is_archived", false)
    .maybeSingle();
  if (res.error) throw new Error(res.error.message);
  return res.data ? rowToWallet(res.data as WalletRow) : null;
}

export async function getWalletOptions(): Promise<Wallet[]> {
  const supabase = await createClient();
  const res = await supabase.from("wallets").select(WALLET_COLS).eq("is_archived", false).order("name");
  return (ok(res) as WalletRow[]).map(rowToWallet);
}

export async function createWallet(input: WalletInput): Promise<void> {
  const supabase = await createClient();
  const user_id = await requireUserId(supabase);
  const { error } = await supabase.from("wallets").insert({
    user_id,
    name: input.name,
    type: input.type,
    opening_balance: input.openingBalance,
    currency: "IDR",
  });
  if (error) throw new Error(error.message);
}

export async function updateWallet(id: string, input: WalletInput): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("wallets")
    .update({ name: input.name, type: input.type, opening_balance: input.openingBalance })
    .eq("id", id)
    .eq("is_archived", false);
  if (error) throw new Error(error.message);
}

// Arsip = soft delete wallet (dikecualikan dari saldo & daftar aktif).
export async function archiveWallet(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("wallets").update({ is_archived: true }).eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------------- Categories ----------------

export async function getCategoryOptions(): Promise<Category[]> {
  const supabase = await createClient();
  const res = await supabase.from("categories").select(CATEGORY_COLS).order("type").order("name");
  return (ok(res) as CategoryRow[]).map(rowToCategory);
}

export async function getCategories(): Promise<Category[]> {
  return getCategoryOptions();
}

export async function getCategoryForEdit(id: string): Promise<Category | null> {
  const supabase = await createClient();
  const res = await supabase.from("categories").select(CATEGORY_COLS).eq("id", id).maybeSingle();
  if (res.error) throw new Error(res.error.message);
  return res.data ? rowToCategory(res.data as CategoryRow) : null;
}

export async function createCategory(input: CategoryInput): Promise<void> {
  const supabase = await createClient();
  const user_id = await requireUserId(supabase);
  const { error } = await supabase.from("categories").insert({
    user_id,
    name: input.name,
    type: input.type,
    icon: input.icon,
    color: input.color,
    is_system: false,
  });
  if (error) throw new Error(error.message);
}

// Hanya kategori pengguna yang bisa diubah (RLS + is_system=false).
export async function updateCategory(id: string, input: CategoryInput): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({ name: input.name, type: input.type, icon: input.icon, color: input.color })
    .eq("id", id)
    .eq("is_system", false);
  if (error) throw new Error(error.message);
}

// Hapus kategori pengguna; transaksi yang memakainya jadi tanpa kategori
// (keputusan #3) — tak ada FK, jadi null-kan manual dulu.
export async function deleteCategory(id: string): Promise<void> {
  const supabase = await createClient();
  const nulled = await supabase.from("transactions").update({ category_id: null }).eq("category_id", id);
  if (nulled.error) throw new Error(nulled.error.message);
  const { error } = await supabase.from("categories").delete().eq("id", id).eq("is_system", false);
  if (error) throw new Error(error.message);
}

// ---------------- Transactions ----------------

export async function getTransactions(filter: TransactionFilter = {}): Promise<TransactionView[]> {
  const supabase = await createClient();
  let q = supabase.from("transactions").select(TX_COLS).is("deleted_at", null);
  if (filter.type) q = q.eq("type", filter.type);
  if (filter.categoryId) q = q.eq("category_id", filter.categoryId);
  if (filter.month) {
    const { start, end } = monthBounds(filter.month);
    q = q.gte("transaction_date", start).lte("transaction_date", end);
  }
  if (filter.walletId) {
    q = q.or(
      `wallet_id.eq.${filter.walletId},from_wallet_id.eq.${filter.walletId},to_wallet_id.eq.${filter.walletId}`,
    );
  }
  if (filter.q) q = q.ilike("description", `%${filter.q}%`);
  const ordered = q.order("transaction_date", { ascending: false }).order("id", { ascending: false });

  const [rows, maps] = await Promise.all([ordered, nameMaps(supabase)]);
  return (ok(rows) as TxRow[]).map((r) => toView(rowToTransaction(r), maps));
}

export async function getRecentTransactions(limit = 6): Promise<TransactionView[]> {
  const supabase = await createClient();
  const [rows, maps] = await Promise.all([
    supabase
      .from("transactions")
      .select(TX_COLS)
      .is("deleted_at", null)
      .order("transaction_date", { ascending: false })
      .order("id", { ascending: false })
      .limit(limit),
    nameMaps(supabase),
  ]);
  return (ok(rows) as TxRow[]).map((r) => toView(rowToTransaction(r), maps));
}

export async function getTransaction(id: string): Promise<Transaction | null> {
  const supabase = await createClient();
  const res = await supabase.from("transactions").select(TX_COLS).eq("id", id).is("deleted_at", null).maybeSingle();
  if (res.error) throw new Error(res.error.message);
  return res.data ? rowToTransaction(res.data as TxRow) : null;
}

function toInsert(input: TransactionInput, user_id: string) {
  return {
    user_id,
    type: input.type,
    amount: input.amount,
    transaction_date: input.transactionDate,
    wallet_id: input.walletId,
    from_wallet_id: input.fromWalletId,
    to_wallet_id: input.toWalletId,
    category_id: input.categoryId,
    description: input.description,
  };
}

export async function createTransaction(input: TransactionInput): Promise<void> {
  const supabase = await createClient();
  const user_id = await requireUserId(supabase);
  const { error } = await supabase.from("transactions").insert(toInsert(input, user_id));
  if (error) throw new Error(error.message);
}

export async function updateTransaction(id: string, input: TransactionInput): Promise<void> {
  const supabase = await createClient();
  const { user_id: _omit, ...fields } = toInsert(input, "");
  void _omit;
  const { error } = await supabase.from("transactions").update(fields).eq("id", id).is("deleted_at", null);
  if (error) throw new Error(error.message);
}

// Soft delete (keputusan #1): isi deleted_at, jangan hapus baris.
export async function deleteTransaction(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("transactions")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null);
  if (error) throw new Error(error.message);
}

// ---------------- Cash flow & reports ----------------

export async function getCashFlowSeries(months = 6): Promise<CashFlowPoint[]> {
  const supabase = await createClient();
  const ms = lastMonths(months);
  const txs = await activeTransactionsBetween(supabase, ms[0].start, ms[ms.length - 1].end);
  return ms.map((m) => {
    const p = computePeriodSummary(txs, m.start, m.end);
    return { label: m.short, income: p.income, expense: p.expense, net: p.netCashFlow };
  });
}

export async function getTransactionsBetween(start: string, end: string): Promise<TransactionView[]> {
  const supabase = await createClient();
  const [txs, maps] = await Promise.all([activeTransactionsBetween(supabase, start, end), nameMaps(supabase)]);
  return txs
    .slice()
    .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate) || b.id.localeCompare(a.id))
    .map((t) => toView(t, maps));
}

export async function getReport(start: string, end: string): Promise<ReportData> {
  const supabase = await createClient();
  const [txs, maps] = await Promise.all([activeTransactionsBetween(supabase, start, end), nameMaps(supabase)]);
  const p = computePeriodSummary(txs, start, end);

  const byId = new Map<string | null, number>();
  for (const t of txs) {
    if (t.type === "EXPENSE") byId.set(t.categoryId, (byId.get(t.categoryId) ?? 0) + t.amount);
  }
  const expenseByCategory: CategorySlice[] = [...byId.entries()]
    .map(([categoryId, total]) => ({
      categoryId,
      name: (categoryId && maps.category.get(categoryId)?.name) || "Tanpa kategori",
      color: (categoryId && maps.category.get(categoryId)?.color) || null,
      total,
      percent: p.expense > 0 ? Math.round((total / p.expense) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return { income: p.income, expense: p.expense, net: p.netCashFlow, expenseByCategory };
}

// ---------------- Budgets ----------------

// shortcut: ambang "mendekati" 80% — tak ditetapkan BUSINESS_LOGIC §8.2.
const BUDGET_WARN = 0.8;

function toBudgetView(b: Budget, spent: number, categoryName: string | null): BudgetView {
  const percent = b.amountLimit > 0 ? Math.round((spent / b.amountLimit) * 100) : 0;
  const status: BudgetStatus =
    spent > b.amountLimit ? "melewati" : spent >= BUDGET_WARN * b.amountLimit ? "mendekati" : "aman";
  return { ...b, categoryName, spent, remaining: b.amountLimit - spent, percent, status };
}

export async function getBudgets(month?: string): Promise<BudgetView[]> {
  const supabase = await createClient();
  const ym = month ?? currentMonthRange().start.slice(0, 7);
  const { start, end } = monthBounds(ym);

  const [bRes, expRes, maps] = await Promise.all([
    supabase.from("budgets").select(BUDGET_COLS).eq("start_date", start),
    supabase
      .from("transactions")
      .select("amount,category_id")
      .eq("type", "EXPENSE")
      .is("deleted_at", null)
      .gte("transaction_date", start)
      .lte("transaction_date", end),
    nameMaps(supabase),
  ]);

  const spentByCat = new Map<string, number>();
  for (const t of ok(expRes) as { amount: number | string; category_id: string | null }[]) {
    if (t.category_id) spentByCat.set(t.category_id, (spentByCat.get(t.category_id) ?? 0) + Number(t.amount));
  }

  return (ok(bRes) as BudgetRow[])
    .map(rowToBudget)
    .map((b) => toBudgetView(b, spentByCat.get(b.categoryId) ?? 0, maps.category.get(b.categoryId)?.name ?? null))
    .sort((a, b) => b.percent - a.percent);
}

export async function getBudgetForEdit(id: string): Promise<Budget | null> {
  const supabase = await createClient();
  const res = await supabase.from("budgets").select(BUDGET_COLS).eq("id", id).maybeSingle();
  if (res.error) throw new Error(res.error.message);
  return res.data ? rowToBudget(res.data as BudgetRow) : null;
}

// true jika sudah ada budget untuk kategori+periode ini (keputusan #5), kecuali exceptId.
export async function budgetExists(categoryId: string, startDate: string, exceptId?: string): Promise<boolean> {
  const supabase = await createClient();
  let q = supabase.from("budgets").select("id").eq("category_id", categoryId).eq("start_date", startDate);
  if (exceptId) q = q.neq("id", exceptId);
  return (ok(await q) as { id: string }[]).length > 0;
}

export async function createBudget(input: BudgetInput): Promise<void> {
  const supabase = await createClient();
  const user_id = await requireUserId(supabase);
  const { start, end } = monthBounds(input.month);
  const { error } = await supabase.from("budgets").insert({
    user_id,
    name: input.name,
    amount_limit: input.amountLimit,
    category_id: input.categoryId,
    period: "MONTHLY",
    start_date: start,
    end_date: end,
  });
  if (error) throw new Error(error.message);
}

export async function updateBudget(id: string, input: BudgetInput): Promise<void> {
  const supabase = await createClient();
  const { start, end } = monthBounds(input.month);
  const { error } = await supabase
    .from("budgets")
    .update({
      name: input.name,
      amount_limit: input.amountLimit,
      category_id: input.categoryId,
      start_date: start,
      end_date: end,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteBudget(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("budgets").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------------- Dashboard ----------------

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const supabase = await createClient();
  const { start, end, label } = currentMonthRange();
  const [wRes, tRes] = await Promise.all([
    supabase.from("wallets").select(WALLET_COLS).eq("is_archived", false),
    supabase.from("transactions").select(TX_COLS).is("deleted_at", null),
  ]);
  const wallets = (ok(wRes) as WalletRow[]).map(rowToWallet);
  const txs = (ok(tRes) as TxRow[]).map(rowToTransaction);
  const period = computePeriodSummary(txs, start, end);
  return {
    totalBalance: computeTotalBalance(wallets, txs),
    income: period.income,
    expense: period.expense,
    netCashFlow: period.netCashFlow,
    periodLabel: label,
  };
}

// ---------------- Target Tabungan ----------------

function toSavingsView(goal: SavingsGoal, saved: number): SavingsGoalView {
  const remaining = Math.max(0, goal.targetAmount - saved);
  const percent = goal.targetAmount > 0 ? Math.round((saved / goal.targetAmount) * 100) : 0;
  return { ...goal, saved, remaining, percent };
}

export async function getSavingsGoals(): Promise<SavingsGoalView[]> {
  const supabase = await createClient();
  const [gRes, cRes] = await Promise.all([
    supabase.from("savings_goals").select(SAVINGS_COLS).order("created_at", { ascending: true }),
    supabase.from("savings_contributions").select("goal_id,amount"),
  ]);

  const savedByGoal = new Map<string, number>();
  for (const c of ok(cRes) as { goal_id: string; amount: number | string }[]) {
    savedByGoal.set(c.goal_id, (savedByGoal.get(c.goal_id) ?? 0) + Number(c.amount));
  }

  return (ok(gRes) as SavingsGoalRow[])
    .map(rowToSavingsGoal)
    .map((g) => toSavingsView(g, savedByGoal.get(g.id) ?? 0));
}

export async function getSavingsGoalDetail(id: string): Promise<SavingsGoalDetail | null> {
  const supabase = await createClient();
  const [gRes, cRes] = await Promise.all([
    supabase.from("savings_goals").select(SAVINGS_COLS).eq("id", id).maybeSingle(),
    supabase
      .from("savings_contributions")
      .select("id,amount,contribution_date,note")
      .eq("goal_id", id)
      .order("contribution_date", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);
  if (gRes.error) throw new Error(gRes.error.message);
  if (!gRes.data) return null;

  const contributions = (
    ok(cRes) as { id: string; amount: number | string; contribution_date: string; note: string | null }[]
  ).map((c): Contribution => ({
    id: c.id,
    amount: Number(c.amount),
    date: c.contribution_date,
    note: c.note,
  }));
  const saved = contributions.reduce((s, c) => s + c.amount, 0);

  return { goal: toSavingsView(rowToSavingsGoal(gRes.data as SavingsGoalRow), saved), contributions };
}

export async function getSavingsGoalForEdit(id: string): Promise<SavingsGoal | null> {
  const supabase = await createClient();
  const res = await supabase.from("savings_goals").select(SAVINGS_COLS).eq("id", id).maybeSingle();
  if (res.error) throw new Error(res.error.message);
  return res.data ? rowToSavingsGoal(res.data as SavingsGoalRow) : null;
}

export async function createSavingsGoal(input: SavingsGoalInput): Promise<void> {
  const supabase = await createClient();
  const user_id = await requireUserId(supabase);
  const { error } = await supabase.from("savings_goals").insert({
    user_id,
    name: input.name,
    target_amount: input.targetAmount,
    target_date: input.targetDate,
    icon: input.icon,
  });
  if (error) throw new Error(error.message);
}

export async function updateSavingsGoal(id: string, input: SavingsGoalInput): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("savings_goals")
    .update({
      name: input.name,
      target_amount: input.targetAmount,
      target_date: input.targetDate,
      icon: input.icon,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteSavingsGoal(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("savings_goals").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function addContribution(input: ContributionInput): Promise<void> {
  const supabase = await createClient();
  const user_id = await requireUserId(supabase);
  const { error } = await supabase.from("savings_contributions").insert({
    user_id,
    goal_id: input.goalId,
    amount: input.amount,
    note: input.note,
  });
  if (error) throw new Error(error.message);
}

// ---------------- Notifikasi (dihitung dari data) ----------------

// Notifikasi diturunkan dari kondisi budget & target tabungan saat ini. Tiap
// item memakai tanggal transaksi/kontribusi terkait sebagai "waktu kejadian";
// dianggap belum dibaca bila lebih baru dari profiles.notifications_seen_at.
export async function getNotifications(): Promise<NotificationFeed> {
  const supabase = await createClient();
  const { start, end } = currentMonthRange();

  const [budgets, goals, expRes, contribRes, profRes] = await Promise.all([
    getBudgets(),
    getSavingsGoals(),
    supabase
      .from("transactions")
      .select("transaction_date,category_id")
      .eq("type", "EXPENSE")
      .is("deleted_at", null)
      .gte("transaction_date", start)
      .lte("transaction_date", end),
    supabase.from("savings_contributions").select("goal_id,contribution_date"),
    supabase.from("profiles").select("notifications_seen_at").maybeSingle(),
  ]);

  const maxExpDate = new Map<string, string>();
  for (const t of ok(expRes) as { transaction_date: string; category_id: string | null }[]) {
    if (!t.category_id) continue;
    const cur = maxExpDate.get(t.category_id);
    if (!cur || t.transaction_date > cur) maxExpDate.set(t.category_id, t.transaction_date);
  }
  const maxContribDate = new Map<string, string>();
  for (const c of ok(contribRes) as { goal_id: string; contribution_date: string }[]) {
    const cur = maxContribDate.get(c.goal_id);
    if (!cur || c.contribution_date > cur) maxContribDate.set(c.goal_id, c.contribution_date);
  }

  const seenAt = (profRes.data as { notifications_seen_at: string | null } | null)?.notifications_seen_at ?? null;
  const seenTime = seenAt ? new Date(seenAt).getTime() : 0;
  const today = todayJakarta();

  const items: AppNotification[] = [];

  for (const b of budgets) {
    const at = maxExpDate.get(b.categoryId) ?? today;
    if (b.percent >= 100) {
      items.push({
        id: `budget-over-${b.id}`,
        severity: "danger",
        title: `Budget ${b.name} melewati batas (${b.percent}%)`,
        body: `Pemakaian bulan ini ${formatIDR(b.spent)} dari batas ${formatIDR(b.amountLimit)}.`,
        at,
        unread: false,
      });
    } else if (b.percent >= 80) {
      items.push({
        id: `budget-near-${b.id}`,
        severity: "warning",
        title: `Budget ${b.name} mendekati batas (${b.percent}%)`,
        body: `Sisa anggaran ${b.name} ${formatIDR(b.remaining)}.`,
        at,
        unread: false,
      });
    }
  }

  for (const g of goals) {
    const at = maxContribDate.get(g.id) ?? today;
    if (g.saved >= g.targetAmount) {
      items.push({
        id: `goal-done-${g.id}`,
        severity: "success",
        title: `Target ${g.name} tercapai 🎉`,
        body: `Terkumpul ${formatIDR(g.saved)} dari target ${formatIDR(g.targetAmount)}.`,
        at,
        unread: false,
      });
    } else if (g.percent >= 80) {
      items.push({
        id: `goal-near-${g.id}`,
        severity: "info",
        title: `Target ${g.name} mencapai ${g.percent}%`,
        body: `Terkumpul ${formatIDR(g.saved)} · kurang ${formatIDR(g.remaining)}.`,
        at,
        unread: false,
      });
    }
  }

  for (const it of items) it.unread = new Date(it.at).getTime() > seenTime;
  items.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));

  return { items, unreadCount: items.filter((i) => i.unread).length };
}

export async function markNotificationsRead(): Promise<void> {
  const supabase = await createClient();
  const user_id = await requireUserId(supabase);
  const { error } = await supabase
    .from("profiles")
    .update({ notifications_seen_at: new Date().toISOString() })
    .eq("id", user_id);
  if (error) throw new Error(error.message);
}

export async function getOnboardingCompleted(): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("onboarding_completed_at")
    .maybeSingle();
  return Boolean((data as { onboarding_completed_at: string | null } | null)?.onboarding_completed_at);
}

export async function markOnboardingComplete(): Promise<void> {
  const supabase = await createClient();
  const user_id = await requireUserId(supabase);
  const { error } = await supabase
    .from("profiles")
    .update({ onboarding_completed_at: new Date().toISOString() })
    .eq("id", user_id);
  if (error) throw new Error(error.message);
}
