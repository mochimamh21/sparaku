"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { saveTransaction, type TransactionFormState } from "@/features/transactions/actions";
import { TX_META } from "@/features/transactions/transaction-meta";
import type { Category, Transaction, TransactionType, Wallet } from "@/types";
import { cn } from "@/utils/cn";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const labelCls = "mb-1 block text-sm font-medium text-ink";
const errCls = "mt-1 text-xs text-expense";

export function TransactionForm({
  wallets,
  categories,
  transaction,
  defaultDate,
}: {
  wallets: Wallet[];
  categories: Category[];
  transaction?: Transaction;
  defaultDate: string; // "hari ini" dihitung di server (zona Jakarta)
}) {
  const [state, action, pending] = useActionState<TransactionFormState, FormData>(
    saveTransaction,
    {},
  );
  const [type, setType] = useState<TransactionType>(transaction?.type ?? "EXPENSE");
  const err = state.fieldErrors ?? {};
  // Tautkan input ke pesan error-nya agar pembaca layar mengumumkannya.
  const inv = (k: string) =>
    err[k] ? ({ "aria-invalid": true, "aria-describedby": `${k}-err` } as const) : undefined;
  const catOptions = categories.filter((c) => c.type === type);

  return (
    <form action={action} className="space-y-5">
      {transaction && <input type="hidden" name="id" value={transaction.id} />}
      <input type="hidden" name="type" value={type} />

      <div>
        <span id="jenis-label" className={labelCls}>Jenis</span>
        <div role="group" aria-labelledby="jenis-label" className="grid grid-cols-3 gap-2">
          {(Object.keys(TX_META) as TransactionType[]).map((t) => (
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
              {TX_META[t].label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="amount">Nominal (Rp)</label>
          <CurrencyInput
            id="amount"
            name="amount"
            defaultValue={transaction?.amount}
            className={field}
            {...inv("amount")}
          />
          {err.amount && <p id="amount-err" role="alert" className={errCls}>{err.amount}</p>}
        </div>
        <div>
          <label className={labelCls} htmlFor="transactionDate">Tanggal</label>
          <input
            id="transactionDate"
            name="transactionDate"
            type="date"
            defaultValue={transaction?.transactionDate ?? defaultDate}
            className={field}
            {...inv("transactionDate")}
          />
          {err.transactionDate && <p id="transactionDate-err" role="alert" className={errCls}>{err.transactionDate}</p>}
        </div>
      </div>

      {type === "TRANSFER" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="fromWalletId">Dari wallet</label>
            <select
              id="fromWalletId"
              name="fromWalletId"
              defaultValue={transaction?.fromWalletId ?? ""}
              className={field}
              {...inv("fromWalletId")}
            >
              <option value="">— pilih —</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
            {err.fromWalletId && <p id="fromWalletId-err" role="alert" className={errCls}>{err.fromWalletId}</p>}
          </div>
          <div>
            <label className={labelCls} htmlFor="toWalletId">Ke wallet</label>
            <select
              id="toWalletId"
              name="toWalletId"
              defaultValue={transaction?.toWalletId ?? ""}
              className={field}
              {...inv("toWalletId")}
            >
              <option value="">— pilih —</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
            {err.toWalletId && <p id="toWalletId-err" role="alert" className={errCls}>{err.toWalletId}</p>}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="walletId">Wallet</label>
            <select
              id="walletId"
              name="walletId"
              defaultValue={transaction?.walletId ?? ""}
              className={field}
              {...inv("walletId")}
            >
              <option value="">— pilih —</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
            {err.walletId && <p id="walletId-err" role="alert" className={errCls}>{err.walletId}</p>}
          </div>
          <div>
            <label className={labelCls} htmlFor="categoryId">Kategori (opsional)</label>
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={transaction?.categoryId ?? ""}
              className={field}
            >
              <option value="">Tanpa kategori</option>
              {catOptions.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div>
        <label className={labelCls} htmlFor="description">Keterangan (opsional)</label>
        <input
          id="description"
          name="description"
          type="text"
          defaultValue={transaction?.description ?? ""}
          className={field}
        />
      </div>

      <div className="flex items-center gap-2 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
        <Link href="/transactions" className={buttonClass("ghost")}>Batal</Link>
      </div>
    </form>
  );
}
