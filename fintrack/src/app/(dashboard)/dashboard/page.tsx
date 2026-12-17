import Link from "next/link";
import { Plus } from "lucide-react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { buttonClass } from "@/components/ui/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import { CashFlowChart } from "@/features/dashboard/components/CashFlowChart";
import { DashboardEmpty } from "@/features/dashboard/components/DashboardEmpty";
import { RecentTransactions } from "@/features/dashboard/components/RecentTransactions";
import { SummaryCards } from "@/features/dashboard/components/SummaryCards";
import { TotalBalanceCard } from "@/features/dashboard/components/TotalBalanceCard";
import { WalletOverview } from "@/features/dashboard/components/WalletOverview";
import {
  getCashFlowSeries,
  getDashboardSummary,
  getOnboardingCompleted,
  getRecentTransactions,
  getWallets,
} from "@/lib/data";

// Route blocking (dirender saat request). Dashboard bergantung pada sesi
// pengguna dan periode berjalan, jadi tidak diprerender statis.
// shortcut: belum streaming. Tingkatkan ke <Suspense> + skeleton saat
// loading-state UI dibangun (UI_STATE_SPECIFICATION).
export const instant = false;

export default async function DashboardPage() {
  await connection();

  // User baru (belum selesai onboarding) diarahkan ke alur onboarding.
  if (!(await getOnboardingCompleted())) redirect("/onboarding");

  const [summary, recent, wallets, cashflow] = await Promise.all([
    getDashboardSummary(),
    getRecentTransactions(6),
    getWallets(),
    getCashFlowSeries(6),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Ringkasan keuangan • ${summary.periodLabel}`}
        actions={
          <Link href="/transactions/new" className={buttonClass("primary")}>
            <Plus className="size-5" />
            Tambah transaksi
          </Link>
        }
      />

      {recent.length === 0 ? (
        <DashboardEmpty />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <TotalBalanceCard total={summary.totalBalance} walletCount={wallets.length} />
            <SummaryCards
              income={summary.income}
              expense={summary.expense}
              net={summary.netCashFlow}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RecentTransactions items={recent} />
            </div>
            <div className="space-y-4">
              <CashFlowChart points={cashflow} />
              <WalletOverview wallets={wallets} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
