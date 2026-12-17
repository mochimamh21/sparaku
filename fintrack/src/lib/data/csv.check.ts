// Self-check CSV aman formula-injection (BUSINESS_LOGIC §11). Murni, tanpa DB.
// Jalankan: pnpm test  (atau: pnpm exec tsx src/lib/data/csv.check.ts)
import assert from "node:assert/strict";
import { toCsv } from "@/utils/csv";

const csv = toCsv([["=cmd", "+1", "-2", "@x", "a,b", 'he"llo', 5000]]);
assert.equal(
  csv,
  `'=cmd,'+1,'-2,'@x,"a,b","he""llo",5000`,
  "netralkan = + - @ ; escape koma/kutip ; angka numerik",
);

console.log("OK: CSV aman formula-injection");
