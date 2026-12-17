// Self-check budget: realisasi/persen/status + keunikan + CRUD. Jalankan:
//   pnpm dlx tsx src/lib/data/budget.check.ts
import assert from "node:assert/strict";
import {
  budgetExists,
  createBudget,
  deleteBudget,
  getBudgets,
  updateBudget,
} from "./index";
import { currentMonthRange } from "@/utils/date";

async function main() {
  const ym = currentMonthRange().start.slice(0, 7);
  const start = currentMonthRange().start;

  const items = await getBudgets(ym);
  assert.equal(items.length, 3, "3 budget seed bulan ini");
  // terurut persen menurun
  assert.ok(items[0].percent >= items[1].percent && items[1].percent >= items[2].percent, "urut persen desc");

  const by = (cat: string) => items.find((b) => b.categoryId === cat)!;
  // tagihan: 1.25jt / 1.5jt = 83% mendekati
  assert.equal(by("c-tagihan").spent, 1_250_000);
  assert.equal(by("c-tagihan").percent, 83);
  assert.equal(by("c-tagihan").status, "mendekati");
  // makan: 625rb / 2jt = 31% aman
  assert.equal(by("c-makan").spent, 625_000);
  assert.equal(by("c-makan").status, "aman");
  // belanja: 1.1jt / 1jt = 110% melewati, sisa negatif
  assert.equal(by("c-belanja").percent, 110);
  assert.equal(by("c-belanja").status, "melewati");
  assert.equal(by("c-belanja").remaining, -100_000);

  // keunikan: sudah ada budget makan periode ini; transport belum
  assert.equal(await budgetExists("c-makan", start), true, "makan sudah ada");
  assert.equal(await budgetExists("c-transport", start), false, "transport belum ada");

  // create transport → muncul, count 4
  await createBudget({ name: "Transport", amountLimit: 500_000, categoryId: "c-transport", month: ym });
  let now = await getBudgets(ym);
  assert.equal(now.length, 4);
  const created = now.find((b) => b.categoryId === "c-transport")!;
  assert.equal(created.spent, 220_000, "realisasi transport (ojek) 220rb");
  assert.equal(created.percent, 44);
  // sekarang sudah ada → exceptId mengecualikan dirinya sendiri
  assert.equal(await budgetExists("c-transport", start), true);
  assert.equal(await budgetExists("c-transport", start, created.id), false, "exceptId abaikan diri sendiri");

  // update batas → persen berubah
  await updateBudget(created.id, { name: "Transport", amountLimit: 220_000, categoryId: "c-transport", month: ym });
  now = await getBudgets(ym);
  assert.equal(now.find((b) => b.id === created.id)!.percent, 100, "220/220 = 100%");

  // delete → kembali 3
  await deleteBudget(created.id);
  assert.equal((await getBudgets(ym)).length, 3);

  // periode lain kosong
  assert.equal((await getBudgets("2020-01")).length, 0, "bulan lain tak ada budget");

  console.log("OK: budget realisasi/persen/status + keunikan + CRUD");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
