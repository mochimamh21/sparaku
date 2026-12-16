// Self-check layer tulis (create/update/delete) + efeknya ke saldo & daftar.
// Jalankan: pnpm dlx tsx src/lib/data/mutations.check.ts
import assert from "node:assert/strict";
import {
  createTransaction,
  deleteTransaction,
  getTransaction,
  getTransactions,
  getWallets,
  updateTransaction,
} from "./index";

const balance = async (id: string) =>
  (await getWallets()).find((w) => w.id === id)!.balance;

async function main() {
  const before = await balance("w-cash");
  const countBefore = (await getTransactions()).length;

  // create expense 10.000 dari w-cash → saldo turun 10.000, daftar +1
  await createTransaction({
    type: "EXPENSE", amount: 10_000, transactionDate: "2026-12-10",
    walletId: "w-cash", fromWalletId: null, toWalletId: null,
    categoryId: "c-makan", description: "cek: kopi",
  });
  const created = (await getTransactions()).find((t) => t.description === "cek: kopi")!;
  assert.ok(created, "transaksi baru muncul di daftar");
  assert.equal((await getTransactions()).length, countBefore + 1);
  assert.equal(await balance("w-cash"), before - 10_000, "saldo turun setelah expense");

  // update jadi 3.000 → saldo turun hanya 3.000 dari awal
  await updateTransaction(created.id, { ...created, amount: 3_000 });
  assert.equal(await balance("w-cash"), before - 3_000, "saldo ikut update");

  // soft delete → hilang dari daftar, tetap bisa diambil? getTransaction menyaring
  await deleteTransaction(created.id);
  assert.equal((await getTransactions()).length, countBefore, "daftar kembali seperti semula");
  assert.equal(await getTransaction(created.id), null, "transaksi terhapus tak terbaca");
  assert.equal(await balance("w-cash"), before, "saldo pulih setelah soft delete");

  console.log("OK: create/update/soft-delete + saldo konsisten");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
