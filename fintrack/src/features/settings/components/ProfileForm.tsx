"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { updateProfile, type SettingsState } from "@/features/settings/actions";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const labelCls = "mb-1 block text-sm font-medium text-ink";

export function ProfileForm({ fullName, email }: { fullName: string; email: string }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(updateProfile, {});

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <p role="alert" className="rounded-lg bg-expense/10 px-3 py-2 text-sm text-expense">{state.error}</p>
      )}
      {state.message && (
        <p role="status" className="rounded-lg bg-primary-container px-3 py-2 text-sm text-on-primary-container">{state.message}</p>
      )}

      <div>
        <label className={labelCls} htmlFor="fullName">Nama lengkap</label>
        <input id="fullName" name="fullName" type="text" defaultValue={fullName} className={field} />
      </div>

      <div>
        <label className={labelCls} htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          readOnly
          disabled
          className={`${field} cursor-not-allowed bg-surface-variant text-ink-soft`}
        />
        <p className="mt-1 text-xs text-ink-soft">Email tidak dapat diubah.</p>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan profil"}
      </Button>
    </form>
  );
}
