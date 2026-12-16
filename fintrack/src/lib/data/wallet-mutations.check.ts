// Self-check layer tulis wallet. Jalankan:
//   pnpm dlx tsx src/lib/data/wallet-mutations.check.ts
import assert from "node:assert/strict";
import {
  archiveWallet,
  createWallet,
  getWalletForEdit,
  getWallets,
  updateWallet,
} from "./index";

const active = async () => getWallets();
const find = async (id: string) => (await active()).find((w) => w.id === id);

async function main() {
  const countBefore = (await active()).length;

  // create: saldo baru = saldo awal (belum ada transaksi)
  await createWallet({ name: "Cek Wallet", type: "BANK", openingBalance: 1_000_000 });
  const created = (await active()).find((w) => w.name === "Cek Wallet")!;
  assert.ok(created, "wallet baru muncul");
  assert.equal((await active()).length, countBefore + 1);
  assert.equal(created.balance, 1_000_000, "saldo = opening tanpa transaksi");

  // update: ganti saldo awal → saldo ikut
  await updateWallet(created.id, { name: "Cek Wallet", type: "BANK", openingBalance: 250_000 });
  assert.equal((await find(created.id))!.balance, 250_000, "saldo ikut update opening");

  // archive: hilang dari daftar aktif & tak bisa diedit
  await archiveWallet(created.id);
  assert.equal((await active()).length, countBefore, "daftar aktif kembali semula");
  assert.equal(await find(created.id), undefined, "wallet terarsip tak di daftar aktif");
  assert.equal(await getWalletForEdit(created.id), null, "wallet terarsip tak bisa diedit");

  console.log("OK: create/update/archive wallet + saldo konsisten");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
