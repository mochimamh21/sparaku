"use client";

import { useActionState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { signUp, type AuthState } from "../actions";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUp, {});

  if (state.message) {
    return (
      <p role="status" className="rounded-lg bg-income/10 px-3 py-3 text-sm text-income">{state.message}</p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      {state.error && (
        <p role="alert" className="rounded-lg bg-expense/10 px-3 py-2 text-sm text-expense">{state.error}</p>
      )}
      <label className="flex flex-col gap-1 text-sm text-ink-soft">
        Email
        <input name="email" type="email" autoComplete="email" required className={field} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-ink-soft">
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} className={field} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-ink-soft">
        Konfirmasi password
        <input name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} className={field} />
      </label>
      <button type="submit" disabled={pending} className={buttonClass("primary") + " w-full justify-center disabled:opacity-60"}>
        {pending ? "Memproses…" : "Daftar"}
      </button>
    </form>
  );
}
