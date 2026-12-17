import Link from "next/link";
import { connection } from "next/server";
import { Plus, Search } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { TransactionList } from "@/features/transactions/components/TransactionList";
import { TX_META } from "@/features/transactions/transaction-meta";
import { getCategoryOptions, getTransactions, getWalletOptions } from "@/lib/data";
import type { TransactionFilter, TransactionType } from "@/types";

// Dirender saat request: membaca store transaksi + filter dari URL.
export const instant = false;

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

const TYPES: TransactionType[] = ["INCOME", "EXPENSE", "TRANSFER"];
const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const sp = await searchParams;

  const typeParam = one(sp.type);
  const filter: TransactionFilter = {
    q: one(sp.q),
    type: TYPES.includes(typeParam as TransactionType) ? (typeParam as TransactionType) : undefined,
    walletId: one(sp.wallet),
    categoryId: one(sp.category),
    month: one(sp.month),
  };
  const hasFilter = Object.values(filter).some(Boolean);

  const [items, wallets, categories] = await Promise.all([
    getTransactions(filter),
    getWalletOptions(),
    getCategoryOptions(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transaksi"
        description={`${items.length} transaksi${hasFilter ? " (terfilter)" : " tercatat"}`}
        actions={
          <Link href="/transactions/new" className={buttonClass("primary")}>
            <Plus className="size-4" /> Tambah
          </Link>
        }
      />

      <Card>
        <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <label className="relative sm:col-span-2 lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
            <input
              name="q"
              type="search"
              defaultValue={filter.q ?? ""}
              placeholder="Cari keterangan…"
              className={`${field} pl-9`}
            />
          </label>
          <select name="type" defaultValue={filter.type ?? ""} className={field} aria-label="Jenis">
            <option value="">Semua jenis</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>{TX_META[t].label}</option>
            ))}
          </select>
          <select name="wallet" defaultValue={filter.walletId ?? ""} className={field} aria-label="Wallet">
            <option value="">Semua wallet</option>
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
          <select name="category" defaultValue={filter.categoryId ?? ""} className={field} aria-label="Kategori">
            <option value="">Semua kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input name="month" type="month" defaultValue={filter.month ?? ""} className={field} aria-label="Bulan" />
          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-6">
            <Button type="submit">Terapkan</Button>
            {hasFilter && (
              <Link href="/transactions" className={buttonClass("ghost")}>Reset</Link>
            )}
          </div>
        </form>
      </Card>

      <TransactionList items={items} />
    </div>
  );
}
