// Self-check filter transaksi. Jalankan:
//   pnpm dlx tsx src/lib/data/transaction-filter.check.ts
import assert from "node:assert/strict";
import { getTransactions } from "./index";
import { currentMonthRange } from "@/utils/date";

async function main() {
  const all = await getTransactions();
  assert.ok(all.length > 0, "ada data");

  // type
  const income = await getTransactions({ type: "INCOME" });
  assert.ok(income.length > 0 && income.every((t) => t.type === "INCOME"), "filter type=INCOME");
  const transfers = await getTransactions({ type: "TRANSFER" });
  assert.ok(transfers.every((t) => t.fromWalletId && t.toWalletId), "transfer punya from/to");

  // wallet: transfer masuk ke w-tabungan harus ikut (lewat toWalletId)
  const tabungan = await getTransactions({ walletId: "w-tabungan" });
  assert.ok(tabungan.length > 0, "ada transaksi menyentuh w-tabungan");
  assert.ok(
    tabungan.every((t) =>
      [t.walletId, t.fromWalletId, t.toWalletId].includes("w-tabungan"),
    ),
    "semua hasil menyentuh w-tabungan",
  );

  // category
  const gaji = await getTransactions({ categoryId: "c-gaji" });
  assert.ok(gaji.length > 0 && gaji.every((t) => t.categoryId === "c-gaji"), "filter kategori");

  // month (bulan berjalan)
  const ym = currentMonthRange().start.slice(0, 7);
  const thisMonth = await getTransactions({ month: ym });
  assert.ok(
    thisMonth.length > 0 && thisMonth.every((t) => t.transactionDate.startsWith(ym)),
    "filter bulan berjalan",
  );

  // q: cari "gaji" di deskripsi (case-insensitive)
  const q = await getTransactions({ q: "gaji" });
  assert.ok(
    q.length > 0 && q.every((t) => (t.description ?? "").toLowerCase().includes("gaji")),
    "cari deskripsi",
  );

  // gabungan: income + bulan berjalan ⊆ income
  const combo = await getTransactions({ type: "INCOME", month: ym });
  assert.ok(
    combo.every((t) => t.type === "INCOME" && t.transactionDate.startsWith(ym)),
    "filter gabungan",
  );
  assert.ok(combo.length <= income.length, "gabungan menyempitkan");

  console.log("OK: filter transaksi (type/wallet/kategori/bulan/cari/gabungan)");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
