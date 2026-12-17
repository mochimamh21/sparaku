"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { saveSavingsGoal, type SavingsFormState } from "@/features/savings/actions";
import { DEFAULT_SAVINGS_ICON, SAVINGS_ICONS } from "@/features/savings/savings-meta";
import type { SavingsGoal } from "@/types";
import { cn } from "@/utils/cn";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const labelCls = "mb-1 block text-sm font-medium text-ink";
const errCls = "mt-1 text-xs text-expense";

export function SavingsGoalForm({ goal }: { goal?: SavingsGoal }) {
  const [state, action, pending] = useActionState<SavingsFormState, FormData>(saveSavingsGoal, {});
  const [icon, setIcon] = useState<string>(goal?.icon ?? DEFAULT_SAVINGS_ICON);
  const err = state.fieldErrors ?? {};
  const inv = (k: string) =>
    err[k] ? ({ "aria-invalid": true, "aria-describedby": `${k}-err` } as const) : undefined;

  return (
    <form action={action} className="space-y-5">
      {goal && <input type="hidden" name="id" value={goal.id} />}
      <input type="hidden" name="icon" value={icon} />

      <div>
        <label className={labelCls} htmlFor="name">Nama target</label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={goal?.name ?? ""}
          placeholder="mis. Dana Darurat, Liburan"
          className={field}
          {...inv("name")}
        />
        {err.name && <p id="name-err" role="alert" className={errCls}>{err.name}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="targetAmount">Target (Rp)</label>
          <CurrencyInput
            id="targetAmount"
            name="targetAmount"
            defaultValue={goal?.targetAmount}
            className={field}
            {...inv("targetAmount")}
          />
          {err.targetAmount && <p id="targetAmount-err" role="alert" className={errCls}>{err.targetAmount}</p>}
        </div>
        <div>
          <label className={labelCls} htmlFor="targetDate">Tenggat (opsional)</label>
          <input
            id="targetDate"
            name="targetDate"
            type="date"
            defaultValue={goal?.targetDate ?? ""}
            className={field}
            {...inv("targetDate")}
          />
          {err.targetDate && <p id="targetDate-err" role="alert" className={errCls}>{err.targetDate}</p>}
        </div>
      </div>

      <div>
        <span id="icon-label" className={labelCls}>Ikon</span>
        <div role="group" aria-labelledby="icon-label" className="flex flex-wrap gap-2">
          {SAVINGS_ICONS.map((src) => {
            const selected = icon === src;
            return (
              <button
                key={src}
                type="button"
                aria-label={`Ikon ${src.split("/").pop()}`}
                aria-pressed={selected}
                onClick={() => setIcon(src)}
                className={cn(
                  "flex size-12 items-center justify-center rounded-lg border transition",
                  selected ? "border-primary bg-primary-container" : "border-border hover:bg-surface-variant",
                )}
              >
                <Image src={src} alt="" width={28} height={28} className="size-7 object-contain" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
        <Link href="/savings" className={buttonClass("ghost")}>Batal</Link>
      </div>
    </form>
  );
}
