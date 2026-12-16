import { cn } from "@/utils/cn";
import { formatIDR } from "@/utils/format";

type Tone = "default" | "income" | "expense" | "transfer" | "auto";

// Satu komponen untuk semua nominal IDR. tone="auto" mewarnai merah bila negatif
// — saldo negatif adalah keadaan sah (keputusan #7), jadi harus tampil benar.
export function MoneyDisplay({
  amount,
  tone = "default",
  signed = false,
  className,
}: {
  amount: number;
  tone?: Tone;
  signed?: boolean;
  className?: string;
}) {
  const toneClass =
    tone === "income"
      ? "text-income"
      : tone === "expense"
        ? "text-expense"
        : tone === "transfer"
          ? "text-transfer"
          : tone === "auto"
            ? amount < 0
              ? "text-expense"
              : "text-ink"
            : "text-ink";

  // Nilai negatif sudah membawa tanda "-"; signed hanya menambah "+" untuk positif.
  const prefix = signed && amount > 0 ? "+" : "";

  return (
    <span className={cn("font-semibold tabular-nums", toneClass, className)}>
      {prefix}
      {formatIDR(amount)}
    </span>
  );
}
