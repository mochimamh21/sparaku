import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { connection } from "next/server";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { SavingsList } from "@/features/savings/components/SavingsList";
import { getSavingsGoals } from "@/lib/data";
import { formatIDR } from "@/utils/format";

export const instant = false;

export default async function SavingsPage() {
  await connection();
  const goals = await getSavingsGoals();
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Target Tabungan"
        description="Pantau progres impian finansialmu."
        actions={
          <Link href="/savings/new" className={buttonClass("primary")}>
            <Plus className="size-5" /> Buat target
          </Link>
        }
      />

      {goals.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <Image src="/assets/icons/21_target_keuangan.png" alt="" width={64} height={64} className="size-16 object-contain" />
          <p className="text-sm text-ink-soft">Belum ada target. Buat target tabungan pertamamu.</p>
          <Link href="/savings/new" className={buttonClass("primary")}>
            <Plus className="size-5" /> Buat target
          </Link>
        </Card>
      ) : (
        <>
          <Card className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <Image src="/assets/icons/23_progress_tabungan.png" alt="" width={56} height={56} className="size-14 object-contain" />
              <div>
                <p className="text-sm font-semibold text-ink-soft">
                  Total Dana Terkumpul ({goals.length} target aktif)
                </p>
                <p className="text-3xl font-bold tabular-nums text-ink">{formatIDR(totalSaved)}</p>
              </div>
            </div>
          </Card>

          <SavingsList goals={goals} />
        </>
      )}
    </div>
  );
}
