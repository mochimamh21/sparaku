// Integration test Server Action saveTransaction (TESTING §3 Transaction:
// nominal 0/negatif ditolak, transfer wallet sama ditolak, jalur valid routing).
// Jalankan lewat `pnpm test`, atau: pnpm exec tsx src/features/transactions/actions.check.ts
import assert from "node:assert/strict";
import { saveTransaction } from "./actions";

const fd = (entries: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.set(k, v);
  return f;
};
const base = { type: "EXPENSE", transactionDate: "2026-12-10", walletId: "w-cash" };

async function errors(entries: Record<string, string>) {
  const r = await saveTransaction({}, fd(entries));
  assert.ok("fieldErrors" in r && r.fieldErrors, "harus menolak dengan fieldErrors");
  return r.fieldErrors!;
}

async function main() {
  // Nominal nol ditolak
  assert.ok((await errors({ ...base, amount: "0" })).amount, "nominal 0 ditolak");
  // Nominal negatif ditolak
  assert.ok((await errors({ ...base, amount: "-5000" })).amount, "nominal negatif ditolak");
  // Non-numerik ditolak
  assert.ok((await errors({ ...base, amount: "abc" })).amount, "nominal non-angka ditolak");
  // Tanggal kosong ditolak
  assert.ok((await errors({ ...base, amount: "1000", transactionDate: "" })).transactionDate);

  // Transfer ke wallet yang sama ditolak (BUSINESS_LOGIC: asal ≠ tujuan)
  const tErr = await errors({
    type: "TRANSFER", amount: "50000", transactionDate: "2026-12-10",
    fromWalletId: "w-cash", toWalletId: "w-cash",
  });
  assert.ok(tErr.toWalletId, "transfer wallet sama ditolak");

  // Jalur valid: saveTransaction redirect() → melempar error ber-digest NEXT_REDIRECT
  await assert.rejects(
    () => saveTransaction({}, fd({ ...base, amount: "12345", categoryId: "c-makan", description: "cek valid" })),
    (e: unknown) => typeof (e as { digest?: string })?.digest === "string" &&
      (e as { digest: string }).digest.startsWith("NEXT_REDIRECT"),
    "transaksi valid mengarahkan ke /transactions",
  );

  console.log("OK: validasi saveTransaction (nominal, tanggal, transfer, jalur valid)");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
