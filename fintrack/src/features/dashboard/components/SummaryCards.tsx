import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { MoneyDisplay } from "@/components/shared/MoneyDisplay";

type Tone = "income" | "expense" | "auto";

function StatCard({
  label,
  amount,
  tone,
  icon,
  signed = false,
}: {
  label: string;
  amount: number;
  tone: Tone;
  icon: string;
  signed?: boolean;
}) {
  return (
    <Card className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink-soft">{label}</span>
        <Image src={icon} alt="" width={36} height={36} className="size-9 object-contain" />
      </div>
      <MoneyDisplay amount={amount} tone={tone} signed={signed} className="block text-2xl" />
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
      <StatCard label="Pemasukan" amount={income} tone="income" icon="/assets/icons/11_pemasukan.png" />
      <StatCard label="Pengeluaran" amount={expense} tone="expense" icon="/assets/icons/12_pengeluaran.png" />
      <StatCard label="Arus Kas Bersih" amount={net} tone="auto" icon="/assets/icons/07_analitik.png" signed />
    </>
  );
}
