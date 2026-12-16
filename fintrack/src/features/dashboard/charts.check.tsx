// Self-check seri arus kas + render chart. Jalankan:
//   pnpm dlx tsx src/features/dashboard/charts.check.tsx
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { CashFlowChart } from "./components/CashFlowChart";
import { getCashFlowSeries, getDashboardSummary } from "@/lib/data";
import { lastMonths } from "@/utils/date";
import type { CashFlowPoint } from "@/types";

async function main() {
  // --- seri data ---
  const months = lastMonths(6);
  assert.equal(months.length, 6, "6 bulan");
  const series = await getCashFlowSeries(6);
  assert.equal(series.length, 6, "6 titik");
  for (const p of series) assert.equal(p.net, p.income - p.expense, "net = income - expense");

  // titik terakhir = bulan berjalan, harus cocok dengan ringkasan dashboard
  const summary = await getDashboardSummary();
  assert.equal(series[series.length - 1].net, summary.netCashFlow, "net bulan ini cocok");

  // --- render: ada data ---
  const withData = renderToStaticMarkup(<CashFlowChart points={series} />);
  assert.ok(withData.includes("<svg"), "render SVG saat ada data");
  assert.ok(withData.includes("<path"), "ada batang");
  assert.ok(withData.includes(months[0].short), "label bulan pertama tampil");
  assert.ok(!withData.includes("Belum ada data"), "tidak menampilkan pesan kosong");

  // --- render: diverging (ada bulan defisit) → dua warna + batang naik & turun ---
  const mixed: CashFlowPoint[] = [
    { label: "Jan", income: 5_000_000, expense: 2_000_000, net: 3_000_000 },
    { label: "Feb", income: 1_000_000, expense: 4_000_000, net: -3_000_000 },
  ];
  const div = renderToStaticMarkup(<CashFlowChart points={mixed} />);
  assert.ok(div.includes("var(--color-income)"), "batang surplus hijau");
  assert.ok(div.includes("var(--color-expense)"), "batang defisit merah");
  assert.ok(div.includes("-Rp3jt"), "label defisit bertanda minus");

  // --- render: semua nol → pesan kosong, tanpa SVG ---
  const zero: CashFlowPoint[] = series.map((p) => ({ ...p, income: 0, expense: 0, net: 0 }));
  const empty = renderToStaticMarkup(<CashFlowChart points={zero} />);
  assert.ok(empty.includes("Belum ada data arus kas"), "pesan kosong saat net semua 0");
  assert.ok(!empty.includes("<svg"), "tidak render SVG saat kosong");

  console.log("OK: seri arus kas + render chart (data & kosong) konsisten");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
