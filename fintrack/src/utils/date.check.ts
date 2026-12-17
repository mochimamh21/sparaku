// Self-check untuk logika tanggal periode (budget, dashboard, laporan).
// Jalankan lewat suite: `pnpm test`. Bukan bagian dari build.
import assert from "node:assert/strict";
import { monthBounds, lastMonths, formatTanggal } from "./date";

// monthBounds: start selalu tgl 1, end = hari terakhir bulan kalender.
assert.deepEqual(monthBounds("2026-12"), { start: "2026-12-01", end: "2026-12-31" }, "Desember 31 hari");
assert.deepEqual(monthBounds("2026-04"), { start: "2026-04-01", end: "2026-04-30" }, "April 30 hari");
assert.deepEqual(monthBounds("2024-02"), { start: "2024-02-01", end: "2024-02-29" }, "Februari kabisat");
assert.deepEqual(monthBounds("2025-02"), { start: "2025-02-01", end: "2025-02-28" }, "Februari non-kabisat");

// lastMonths: n bulan, urut lama -> baru, tiap end hari terakhir bulannya,
// dan bersambung (selisih tepat 1 bulan, termasuk saat tahun berganti).
const months = lastMonths(13); // >12 memaksa minimal satu pergantian tahun
assert.equal(months.length, 13, "jumlah bulan");
for (const m of months) {
  assert.match(m.start, /-01$/, "start tgl 1");
  // end = tepat sehari sebelum tgl 1 bulan berikutnya
  const [ey, em, ed] = m.end.split("-").map(Number);
  const dayAfter = new Date(Date.UTC(ey, em - 1, ed + 1));
  assert.equal(dayAfter.getUTCDate(), 1, `${m.end} adalah hari terakhir bulan`);
}
for (let i = 1; i < months.length; i++) {
  const [py, pm] = months[i - 1].start.split("-").map(Number);
  const [cy, cm] = months[i].start.split("-").map(Number);
  assert.equal(cy * 12 + cm - (py * 12 + pm), 1, "bulan bersambung tanpa lompatan/mundur");
}

// formatTanggal: ISO -> tampilan Indonesia singkat.
assert.equal(formatTanggal("2026-12-16"), "16 Des 2026", "format tanggal");
assert.equal(formatTanggal("2024-01-01"), "1 Jan 2024", "format tanggal awal tahun");

console.log("OK: logika tanggal periode lolos");
