// Model domain Sparáku. Dicocokkan dengan DATABASE_DESIGN.md §4:
// enum, nullability, dan aturan bentuk data transaksi per jenis.

export type WalletType = "CASH" | "BANK" | "E_WALLET" | "OTHER";
export type TransactionType = "INCOME" | "EXPENSE" | "TRANSFER";
export type CategoryType = "INCOME" | "EXPENSE";

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  // shortcut: IDR dipakai sebagai number rupiah utuh di layer dummy. Layer
  // Supabase nanti memakai numeric(14,2) dan decimal string (API_CONTRACT §Wallets).
  openingBalance: number;
  currency: "IDR";
  archived: boolean;
  createdAt: string; // ISO
}

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  icon: string | null; // nama ikon (DATABASE_DESIGN §4.3)
  color: string | null; // token/hex warna
  isSystem: boolean;
}

// Data kategori dari form (isSystem selalu false untuk kategori buatan pengguna).
export interface CategoryInput {
  name: string;
  type: CategoryType;
  icon: string | null;
  color: string | null;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  transactionDate: string; // YYYY-MM-DD (business date, Asia/Jakarta)
  // INCOME/EXPENSE pakai walletId; TRANSFER pakai from/to dan walletId null.
  walletId: string | null;
  fromWalletId: string | null;
  toWalletId: string | null;
  // income/expense boleh null (keputusan #3); TRANSFER wajib null.
  categoryId: string | null;
  description: string | null;
  // Soft delete (keputusan #1): null berarti aktif. Setiap perhitungan menyaringnya.
  deletedAt: string | null;
}

// Data masuk dari form, sudah dinormalkan sesuai jenis sebelum disimpan.
export interface TransactionInput {
  type: TransactionType;
  amount: number;
  transactionDate: string;
  walletId: string | null;
  fromWalletId: string | null;
  toWalletId: string | null;
  categoryId: string | null;
  description: string | null;
}

// Data wallet dari form (currency & archived diset layer data, bukan form).
export interface WalletInput {
  name: string;
  type: WalletType;
  openingBalance: number;
}

// Filter daftar transaksi (dibaca dari URL searchParams). Semua opsional.
export interface TransactionFilter {
  q?: string; // cari di deskripsi
  type?: TransactionType;
  walletId?: string;
  categoryId?: string;
  month?: string; // "YYYY-MM"
}

export interface WalletWithBalance extends Wallet {
  balance: number;
}

export interface TransactionView extends Transaction {
  walletName: string | null; // sumber (income/expense) atau asal (transfer)
  toWalletName: string | null; // tujuan transfer; null untuk income/expense
  categoryName: string | null;
}

export interface CategorySlice {
  categoryId: string | null;
  name: string;
  color: string | null;
  total: number;
  percent: number; // bagian dari total expense pada rentang
}

export interface ReportData {
  income: number;
  expense: number;
  net: number;
  expenseByCategory: CategorySlice[];
}

export type BudgetStatus = "aman" | "mendekati" | "melewati";

export interface Budget {
  id: string;
  name: string;
  amountLimit: number;
  period: "MONTHLY";
  startDate: string; // YYYY-MM-01
  endDate: string; // hari terakhir bulan
  categoryId: string; // kategori EXPENSE
}

// Data budget dari form; month "YYYY-MM" diturunkan ke start/end (bulan penuh).
export interface BudgetInput {
  name: string;
  amountLimit: number;
  categoryId: string;
  month: string; // "YYYY-MM"
}

export interface BudgetView extends Budget {
  categoryName: string | null;
  spent: number; // realisasi (expense pada kategori & periode)
  remaining: number; // batas - realisasi (boleh negatif)
  percent: number; // realisasi/batas × 100, dibulatkan
  status: BudgetStatus;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  targetDate: string | null; // YYYY-MM-DD, tenggat opsional
  icon: string | null; // kunci ikon Asset
}

// Data target dari form. targetDate kosong = tanpa tenggat.
export interface SavingsGoalInput {
  name: string;
  targetAmount: number;
  targetDate: string | null;
  icon: string | null;
}

export interface SavingsGoalView extends SavingsGoal {
  saved: number; // SUM kontribusi
  remaining: number; // target - terkumpul (minimal 0)
  percent: number; // terkumpul/target × 100, dibulatkan (maks 100 utk bar)
}

export interface ContributionInput {
  goalId: string;
  amount: number;
  note: string | null;
}

export interface Contribution {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string | null;
}

export interface SavingsGoalDetail {
  goal: SavingsGoalView;
  contributions: Contribution[]; // terbaru dulu
}

export type NotificationSeverity = "danger" | "warning" | "success" | "info";

export interface AppNotification {
  id: string; // kunci stabil (mis. "budget-over-<id>")
  severity: NotificationSeverity;
  title: string;
  body: string;
  at: string; // ISO/tanggal kejadian terkait (dari transaksi/kontribusi terbaru)
  unread: boolean;
}

export interface NotificationFeed {
  items: AppNotification[];
  unreadCount: number;
}

export interface CashFlowPoint {
  label: string; // nama bulan singkat, mis. "Des"
  income: number;
  expense: number;
  net: number; // income - expense
}

export interface DashboardSummary {
  totalBalance: number;
  income: number;
  expense: number;
  netCashFlow: number;
  periodLabel: string;
}
