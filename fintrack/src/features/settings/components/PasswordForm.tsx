"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { changePassword, type SettingsState } from "@/features/settings/actions";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const labelCls = "mb-1 block text-sm font-medium text-ink";

export function PasswordForm() {
  const [state, action, pending] = useActionState<SettingsState, FormData>(changePassword, {});

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <p role="alert" className="rounded-lg bg-expense/10 px-3 py-2 text-sm text-expense">{state.error}</p>
      )}
      {state.message && (
        <p role="status" className="rounded-lg bg-primary-container px-3 py-2 text-sm text-on-primary-container">{state.message}</p>
      )}

      <div>
        <label className={labelCls} htmlFor="password">Password baru</label>
        <input id="password" name="password" type="password" autoComplete="new-password" className={field} />
      </div>
      <div>
        <label className={labelCls} htmlFor="confirmPassword">Konfirmasi password</label>
        <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" className={field} />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan…" : "Perbarui password"}
      </Button>
    </form>
  );
}
