"use client";

import { useActionState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { signIn, type AuthState } from "../actions";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});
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
        <input name="password" type="password" autoComplete="current-password" required className={field} />
      </label>
      <button type="submit" disabled={pending} className={buttonClass("primary") + " w-full justify-center disabled:opacity-60"}>
        {pending ? "Memproses…" : "Masuk"}
      </button>
    </form>
  );
}
