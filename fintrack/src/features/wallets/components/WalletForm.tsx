"use client";

import Link from "next/link";
import { type ReactNode, useActionState, useState } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { saveWallet, type WalletFormState } from "@/features/wallets/actions";
import { TYPE_LABEL, WALLET_TYPES } from "@/features/wallets/wallet-meta";
import type { Wallet, WalletType } from "@/types";
import { cn } from "@/utils/cn";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const labelCls = "mb-1 block text-sm font-medium text-ink";
const errCls = "mt-1 text-xs text-expense";

type WalletAction = (prev: WalletFormState, data: FormData) => Promise<WalletFormState>;

export function WalletForm({
  wallet,
  action: formAction = saveWallet,
  submitLabel = "Simpan",
  cancel,
}: {
  wallet?: Wallet;
  action?: WalletAction;
  submitLabel?: string;
  // ReactNode menggantikan tombol "Batal"; undefined = default link ke /wallets.
  cancel?: ReactNode;
}) {
  const [state, action, pending] = useActionState<WalletFormState, FormData>(
    formAction,
    {},
  );
  const [type, setType] = useState<WalletType>(wallet?.type ?? "CASH");
  const err = state.fieldErrors ?? {};
  // Tautkan input ke pesan error-nya agar pembaca layar mengumumkannya.
  const inv = (k: string) =>
    err[k] ? ({ "aria-invalid": true, "aria-describedby": `${k}-err` } as const) : undefined;

  return (
    <form action={action} className="space-y-5">
      {wallet && <input type="hidden" name="id" value={wallet.id} />}
      <input type="hidden" name="type" value={type} />

      <div>
        <label className={labelCls} htmlFor="name">Nama wallet</label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={wallet?.name ?? ""}
          placeholder="mis. BCA, Dompet Tunai"
          className={field}
          {...inv("name")}
        />
        {err.name && <p id="name-err" role="alert" className={errCls}>{err.name}</p>}
      </div>

      <div>
        <span id="jenis-label" className={labelCls}>Jenis</span>
        <div role="group" aria-labelledby="jenis-label" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {WALLET_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm font-semibold transition",
                type === t
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-surface text-ink-soft hover:bg-background",
              )}
            >
              {TYPE_LABEL[t]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="openingBalance">Saldo awal (Rp)</label>
        <CurrencyInput
          id="openingBalance"
          name="openingBalance"
          defaultValue={wallet?.openingBalance ?? 0}
          className={field}
          {...inv("openingBalance")}
        />
        {err.openingBalance && <p id="openingBalance-err" role="alert" className={errCls}>{err.openingBalance}</p>}
      </div>

      <div className="flex items-center gap-2 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : submitLabel}
        </Button>
        {cancel === undefined ? (
          <Link href="/wallets" className={buttonClass("ghost")}>Batal</Link>
        ) : (
          cancel
        )}
      </div>
    </form>
  );
}
