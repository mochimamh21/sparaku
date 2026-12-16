import Link from "next/link";
import { connection } from "next/server";
import { Pencil, Plus, Archive } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { archiveWalletAction } from "@/features/wallets/actions";
import { TYPE_ICON, TYPE_LABEL } from "@/features/wallets/wallet-meta";
import { getWallets } from "@/lib/data";

export const instant = false;

export default async function WalletsPage() {
  await connection();
  const wallets = await getWallets();
  const total = wallets.reduce((sum, w) => sum + w.balance, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wallet"
        description={`${wallets.length} wallet aktif`}
        actions={
          <Link href="/wallets/new" className={buttonClass("primary")}>
            <Plus className="size-4" /> Tambah
          </Link>
        }
      />

      {wallets.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm text-ink-soft">Belum ada wallet. Buat wallet pertamamu.</p>
          <Link href="/wallets/new" className={buttonClass("primary")}>
            <Plus className="size-4" /> Tambah wallet
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wallets.map((w) => {
            const Icon = TYPE_ICON[w.type];
            return (
              <Card key={w.id} className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background text-ink-soft">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{w.name}</p>
                    <p className="text-xs text-ink-soft">{TYPE_LABEL[w.type]}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-ink-soft">Saldo</p>
                  <MoneyDisplay amount={w.balance} tone="auto" className="text-xl" />
                </div>
                <div className="mt-1 flex items-center gap-2 border-t border-border pt-3">
                  <Link
                    href={`/wallets/${w.id}/edit`}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-ink-soft transition hover:bg-background hover:text-ink"
                  >
                    <Pencil className="size-4" /> Ubah
                  </Link>
                  <form action={archiveWalletAction} className="ml-auto">
                    <input type="hidden" name="id" value={w.id} />
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-ink-soft transition hover:bg-expense/10 hover:text-expense"
                    >
                      <Archive className="size-4" /> Arsipkan
                    </button>
                  </form>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {wallets.length > 0 && (
        <Card className="flex items-center justify-between">
          <span className="text-sm font-medium text-ink-soft">Total Saldo</span>
          <MoneyDisplay amount={total} tone="auto" className="text-lg" />
        </Card>
      )}
    </div>
  );
}
