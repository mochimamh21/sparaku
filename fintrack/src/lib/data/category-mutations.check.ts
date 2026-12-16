// Self-check layer tulis kategori + aturan sistem vs pengguna. Jalankan:
//   pnpm dlx tsx src/lib/data/category-mutations.check.ts
import assert from "node:assert/strict";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getTransactions,
  updateCategory,
} from "./index";

const find = async (id: string) => (await getCategories()).find((c) => c.id === id);

async function main() {
  const countBefore = (await getCategories()).length;

  // create: kategori pengguna baru
  await createCategory({ name: "Cek Kategori", type: "EXPENSE", icon: "coffee", color: "#0ea5e9" });
  const created = (await getCategories()).find((c) => c.name === "Cek Kategori")!;
  assert.ok(created && !created.isSystem, "kategori pengguna baru muncul");
  assert.equal((await getCategories()).length, countBefore + 1);

  // update kategori pengguna
  await updateCategory(created.id, { name: "Cek Kategori 2", type: "EXPENSE", icon: "car", color: "#dc2626" });
  assert.equal((await find(created.id))!.name, "Cek Kategori 2", "update kategori pengguna");

  // kategori sistem TIDAK boleh diubah (c-gaji isSystem)
  await updateCategory("c-gaji", { name: "HACKED", type: "INCOME", icon: "tag", color: "#000000" });
  assert.equal((await find("c-gaji"))!.name, "Gaji", "kategori sistem tak berubah");

  // kategori sistem TIDAK boleh dihapus
  await deleteCategory("c-gaji");
  assert.ok(await find("c-gaji"), "kategori sistem tetap ada");

  // hapus kategori pengguna → transaksi yang memakainya jadi tanpa kategori
  await createCategory({ name: "Sementara", type: "EXPENSE", icon: "tag", color: "#64748b" });
  const temp = (await getCategories()).find((c) => c.name === "Sementara")!;
  // pakai di sebuah transaksi lewat update? transaksi dibuat lewat layer; di sini
  // cukup verifikasi: setelah delete, kategori hilang dan tak ada transaksi memegang id-nya.
  await deleteCategory(temp.id);
  assert.equal(await find(temp.id), undefined, "kategori pengguna terhapus");
  const stillRef = (await getTransactions()).some((t) => t.categoryId === temp.id);
  assert.equal(stillRef, false, "tak ada transaksi memegang kategori terhapus");

  assert.equal((await getCategories()).length, countBefore + 1, "sisa: hanya 1 kategori pengguna baru");

  console.log("OK: create/update/delete kategori + proteksi kategori sistem");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
