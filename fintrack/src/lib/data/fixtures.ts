import type { Budget, Category, Transaction, Wallet } from "@/types";
import { currentMonthRange, isoMonthsAgo } from "@/utils/date";

// Data dummy in-memory untuk fase tanpa backend. Satu-satunya tempat yang
// "mengada-adakan" data; saat Supabase masuk, file ini hilang dan index.ts
// mengambil dari database. Tanggal transaksi relatif terhadap bulan sekarang
// agar ringkasan dashboard selalu hidup.

export const wallets: Wallet[] = [
  { id: "w-cash", name: "Dompet Tunai", type: "CASH", openingBalance: 500_000, currency: "IDR", archived: false, createdAt: "2026-09-01" },
  { id: "w-bca", name: "BCA", type: "BANK", openingBalance: 12_000_000, currency: "IDR", archived: false, createdAt: "2026-09-01" },
  { id: "w-gopay", name: "GoPay", type: "E_WALLET", openingBalance: 250_000, currency: "IDR", archived: false, createdAt: "2026-09-01" },
  { id: "w-tabungan", name: "Tabungan", type: "BANK", openingBalance: 8_000_000, currency: "IDR", archived: false, createdAt: "2026-09-01" },
];

export const categories: Category[] = [
  { id: "c-gaji", name: "Gaji", type: "INCOME", icon: "banknote", color: "#16a36a", isSystem: true },
  { id: "c-bonus", name: "Bonus", type: "INCOME", icon: "gift", color: "#2563eb", isSystem: true },
  { id: "c-lain-in", name: "Pemasukan Lain", type: "INCOME", icon: "plus-circle", color: "#64748b", isSystem: true },
  { id: "c-makan", name: "Makanan & Minuman", type: "EXPENSE", icon: "utensils", color: "#f97316", isSystem: true },
  { id: "c-transport", name: "Transportasi", type: "EXPENSE", icon: "car", color: "#2563eb", isSystem: true },
  { id: "c-tagihan", name: "Tagihan", type: "EXPENSE", icon: "receipt", color: "#dc2626", isSystem: true },
  { id: "c-belanja", name: "Belanja", type: "EXPENSE", icon: "shopping-bag", color: "#f59e0b", isSystem: true },
  { id: "c-hiburan", name: "Hiburan", type: "EXPENSE", icon: "film", color: "#8b5cf6", isSystem: false },
];

let seq = 0;
const nextId = () => `t-${String(++seq).padStart(3, "0")}`;

// ID transaksi baru dari form. Melanjutkan seq agar tetap urut setelah seed,
// sehingga tie-break "terbaru dulu" pada tanggal sama tetap benar.
export const newTransactionId = nextId;

let wseq = 0;
export const newWalletId = () => `w-new-${++wseq}`;

let cseq = 0;
export const newCategoryId = () => `c-new-${++cseq}`;

let bseq = 0;
export const newBudgetId = () => `b-new-${++bseq}`;

// Budget contoh untuk bulan berjalan (status beragam vs realisasi di transaksi):
// tagihan ~83% (mendekati), makan ~31% (aman), belanja >100% (melewati).
const { start: mStart, end: mEnd } = currentMonthRange();
export const budgets: Budget[] = [
  { id: "b-makan", name: "Makan bulanan", amountLimit: 2_000_000, period: "MONTHLY", startDate: mStart, endDate: mEnd, categoryId: "c-makan" },
  { id: "b-tagihan", name: "Tagihan", amountLimit: 1_500_000, period: "MONTHLY", startDate: mStart, endDate: mEnd, categoryId: "c-tagihan" },
  { id: "b-belanja", name: "Belanja", amountLimit: 1_000_000, period: "MONTHLY", startDate: mStart, endDate: mEnd, categoryId: "c-belanja" },
];

const income = (monthsAgo: number, day: number, amount: number, walletId: string, categoryId: string, description: string): Transaction => ({
  id: nextId(), type: "INCOME", amount, transactionDate: isoMonthsAgo(monthsAgo, day),
  walletId, fromWalletId: null, toWalletId: null, categoryId, description, deletedAt: null,
});

const expense = (monthsAgo: number, day: number, amount: number, walletId: string, categoryId: string | null, description: string): Transaction => ({
  id: nextId(), type: "EXPENSE", amount, transactionDate: isoMonthsAgo(monthsAgo, day),
  walletId, fromWalletId: null, toWalletId: null, categoryId, description, deletedAt: null,
});

const transfer = (monthsAgo: number, day: number, amount: number, fromWalletId: string, toWalletId: string, description: string): Transaction => ({
  id: nextId(), type: "TRANSFER", amount, transactionDate: isoMonthsAgo(monthsAgo, day),
  walletId: null, fromWalletId, toWalletId, categoryId: null, description, deletedAt: null,
});

export const transactions: Transaction[] = [
  // --- Dua bulan lalu ---
  income(2, 25, 9_500_000, "w-bca", "c-gaji", "Gaji Oktober"),
  expense(2, 3, 1_200_000, "w-bca", "c-tagihan", "Listrik & internet"),
  expense(2, 10, 450_000, "w-gopay", "c-makan", "Belanja mingguan"),
  expense(2, 18, 180_000, "w-cash", "c-transport", "Bensin"),
  transfer(2, 26, 3_000_000, "w-bca", "w-tabungan", "Sisihkan tabungan"),

  // --- Satu bulan lalu ---
  income(1, 25, 9_500_000, "w-bca", "c-gaji", "Gaji November"),
  income(1, 12, 750_000, "w-bca", "c-bonus", "Bonus proyek"),
  expense(1, 2, 1_250_000, "w-bca", "c-tagihan", "Listrik & internet"),
  expense(1, 8, 520_000, "w-gopay", "c-makan", "Makan di luar"),
  expense(1, 15, 300_000, "w-cash", "c-hiburan", "Nonton & hangout"),
  expense(1, 20, 890_000, "w-bca", "c-belanja", "Baju & kebutuhan"),
  transfer(1, 26, 3_000_000, "w-bca", "w-tabungan", "Sisihkan tabungan"),

  // --- Bulan ini ---
  income(0, 5, 9_500_000, "w-bca", "c-gaji", "Gaji bulan ini"),
  expense(0, 2, 1_250_000, "w-bca", "c-tagihan", "Listrik & internet"),
  expense(0, 4, 85_000, "w-gopay", "c-makan", "Kopi & sarapan"),
  expense(0, 6, 220_000, "w-gopay", "c-transport", "Ongkos ojek online"),
  expense(0, 8, 540_000, "w-cash", "c-makan", "Belanja mingguan"),
  expense(0, 10, 150_000, "w-cash", "c-hiburan", "Langganan streaming"),
  expense(0, 12, 1_100_000, "w-bca", "c-belanja", "Sepatu baru"),
  income(0, 14, 300_000, "w-gopay", "c-lain-in", "Jual barang bekas"),
  transfer(0, 15, 2_000_000, "w-bca", "w-tabungan", "Sisihkan tabungan"),
];
