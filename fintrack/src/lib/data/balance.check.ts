// Self-check untuk logika saldo. Jalankan: `node src/lib/data/balance.check.ts`
// (Node 24 menjalankan TypeScript via type-stripping). Bukan bagian dari build.
import assert from "node:assert/strict";
import type { Transaction, Wallet } from "@/types";
import {
  computeWalletBalance,
  computeTotalBalance,
  computePeriodSummary,
} from "./balance";

const w = (id: string, openingBalance: number): Wallet => ({
  id,
  name: id,
  type: "CASH",
  openingBalance,
  currency: "IDR",
  archived: false,
  createdAt: "2026-01-01",
});

const tx = (p: Partial<Transaction>): Transaction => ({
  id: Math.random().toString(),
  type: "EXPENSE",
  amount: 0,
  transactionDate: "2026-12-01",
  walletId: null,
  fromWalletId: null,
  toWalletId: null,
  categoryId: null,
  description: null,
  deletedAt: null,
  ...p,
});

const a = w("A", 100_000);
const b = w("B", 0);
const txs: Transaction[] = [
  tx({ type: "INCOME", amount: 50_000, walletId: "A" }),
  tx({ type: "EXPENSE", amount: 20_000, walletId: "A" }),
  tx({ type: "TRANSFER", amount: 30_000, fromWalletId: "A", toWalletId: "B" }),
  tx({ type: "INCOME", amount: 10_000, walletId: "A" }),
  // transaksi terhapus WAJIB diabaikan (keputusan #1):
  tx({ type: "EXPENSE", amount: 99_999, walletId: "A", deletedAt: "2026-12-05" }),
];

// 100000 + 50000 - 20000 - 30000 + 10000 = 110000
assert.equal(computeWalletBalance(a, txs), 110_000, "saldo wallet A");
// B hanya menerima transfer masuk 30000
assert.equal(computeWalletBalance(b, txs), 30_000, "saldo wallet B (transfer masuk)");
assert.equal(computeTotalBalance([a, b], txs), 140_000, "total saldo");

// wallet terarsip tidak masuk total
const archived = { ...w("C", 500_000), archived: true };
assert.equal(computeTotalBalance([a, b, archived], txs), 140_000, "arsip dikecualikan");

// periode: income 60000, expense 20000 (transfer & terhapus dikecualikan)
const p = computePeriodSummary(txs, "2026-12-01", "2026-12-31");
assert.equal(p.income, 60_000, "income periode");
assert.equal(p.expense, 20_000, "expense periode");
assert.equal(p.netCashFlow, 40_000, "net cash flow");

// di luar rentang tidak dihitung
const pEmpty = computePeriodSummary(txs, "2026-11-01", "2026-11-30");
assert.equal(pEmpty.income, 0, "di luar periode");

console.log("OK: semua assert saldo lolos");
