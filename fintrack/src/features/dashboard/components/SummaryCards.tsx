import { ArrowDownLeft, ArrowUpRight, TrendingUp, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";
import { cn } from "@/utils/cn";

type Tone = "income" | "expense" | "auto";

function StatCard({
  label,
  amount,
  tone,
  icon: Icon,
  signed = false,
}: {
  label: string;
  amount: number;
  tone: Tone;
  icon: LucideIcon;
  signed?: boolean;
}) {
  const iconWrap =
    tone === "income"
      ? "bg-income/10 text-income"
      : tone === "expense"
        ? "bg-expense/10 text-expense"
        : "bg-info/10 text-info";
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-ink-soft">{label}</span>
        <span className={cn("flex size-8 items-center justify-center rounded-full", iconWrap)}>
          <Icon className="size-4" />
        </span>
      </div>
      <MoneyDisplay
        amount={amount}
        tone={tone}
        signed={signed}
        className="mt-3 block text-2xl"
      />
    </Card>
  );
}

export function SummaryCards({
  income,
  expense,
  net,
}: {
  income: number;
  expense: number;
  net: number;
}) {
  return (
    <>
      <StatCard label="Pemasukan" amount={income} tone="income" icon={ArrowDownLeft} />
      <StatCard label="Pengeluaran" amount={expense} tone="expense" icon={ArrowUpRight} />
      <StatCard label="Arus Kas Bersih" amount={net} tone="auto" icon={TrendingUp} signed />
    </>
  );
}
