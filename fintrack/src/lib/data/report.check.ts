// Self-check laporan: rekonsiliasi breakdown↔ringkasan + rentang + CSV aman.
// Jalankan: pnpm dlx tsx src/lib/data/report.check.ts
import assert from "node:assert/strict";
import { getReport, getTransactionsBetween } from "./index";
import { currentMonthRange } from "@/utils/date";
import { toCsv } from "@/utils/csv";

async function main() {
  const { start, end } = currentMonthRange();
  const r = await getReport(start, end);

  // Rekonsiliasi (BUSINESS_LOGIC §10.2): Σ breakdown kategori = total expense ringkasan.
  const sum = r.expenseByCategory.reduce((s, c) => s + c.total, 0);
  assert.equal(sum, r.expense, "total breakdown = expense ringkasan");
  assert.ok(r.expense > 0 && r.income > 0, "seed bulan ini punya income & expense");
  assert.equal(r.net, r.income - r.expense, "net = income - expense");

  // Terurut total menurun
  for (let i = 1; i < r.expenseByCategory.length; i++) {
    assert.ok(r.expenseByCategory[i - 1].total >= r.expenseByCategory[i].total, "urut total desc");
  }

  // Rentang inklusif: semua transaksi ekspor berada dalam [start, end].
  const tx = await getTransactionsBetween(start, end);
  assert.ok(tx.every((t) => t.transactionDate >= start && t.transactionDate <= end), "dalam rentang");
  // Transfer tetap bertipe TRANSFER (tidak dikonversi) bila ada.
  assert.ok(tx.every((t) => ["INCOME", "EXPENSE", "TRANSFER"].includes(t.type)));

  // Rentang kosong → nol.
  const empty = await getReport("2020-01-01", "2020-01-31");
  assert.equal(empty.expense, 0);
  assert.equal(empty.expenseByCategory.length, 0);

  // CSV aman formula-injection (BUSINESS_LOGIC §11).
  const csv = toCsv([["=cmd", "+1", "-2", "@x", "a,b", 'he"llo', 5000]]);
  assert.equal(
    csv,
    `'=cmd,'+1,'-2,'@x,"a,b","he""llo",5000`,
    "netralkan = + - @ ; escape koma/kutip ; angka numerik",
  );

  console.log("OK: laporan rekonsiliasi + rentang + CSV aman");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
