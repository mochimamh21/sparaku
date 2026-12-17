"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { saveCategory, type CategoryFormState } from "@/features/categories/actions";
import {
  CATEGORY_COLORS,
  CATEGORY_ICON_NAMES,
  DEFAULT_COLOR,
  DEFAULT_ICON,
  iconFor,
} from "@/features/categories/category-meta";
import type { Category, CategoryType } from "@/types";
import { cn } from "@/utils/cn";

const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50";
const labelCls = "mb-1 block text-sm font-medium text-ink";
const errCls = "mt-1 text-xs text-expense";

export function CategoryForm({ category }: { category?: Category }) {
  const [state, action, pending] = useActionState<CategoryFormState, FormData>(
    saveCategory,
    {},
  );
  const [type, setType] = useState<CategoryType>(category?.type ?? "EXPENSE");
  const [icon, setIcon] = useState<string>(category?.icon ?? DEFAULT_ICON);
  const [color, setColor] = useState<string>(category?.color ?? DEFAULT_COLOR);
  const err = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-5">
      {category && <input type="hidden" name="id" value={category.id} />}
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="icon" value={icon} />
      <input type="hidden" name="color" value={color} />

      <div>
        <label className={labelCls} htmlFor="name">Nama kategori</label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={category?.name ?? ""}
          placeholder="mis. Makanan, Transportasi"
          className={field}
          aria-invalid={err.name ? true : undefined}
          aria-describedby={err.name ? "name-err" : undefined}
        />
        {err.name && <p id="name-err" role="alert" className={errCls}>{err.name}</p>}
      </div>

      <div>
        <span id="jenis-label" className={labelCls}>Jenis</span>
        <div role="group" aria-labelledby="jenis-label" className="grid grid-cols-2 gap-2">
          {(["INCOME", "EXPENSE"] as CategoryType[]).map((t) => (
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
              {t === "INCOME" ? "Pemasukan" : "Pengeluaran"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span id="warna-label" className={labelCls}>Warna</span>
        <div role="group" aria-labelledby="warna-label" className="flex flex-wrap gap-2">
          {CATEGORY_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Warna ${c}`}
              aria-pressed={color === c}
              onClick={() => setColor(c)}
              className={cn(
                "size-8 rounded-full ring-2 ring-offset-2 ring-offset-surface transition",
                color === c ? "ring-ink" : "ring-transparent",
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <div>
        <span id="ikon-label" className={labelCls}>Ikon</span>
        <div role="group" aria-labelledby="ikon-label" className="grid grid-cols-6 gap-2 sm:grid-cols-8">
          {CATEGORY_ICON_NAMES.map((name) => {
            const Icon = iconFor(name);
            const selected = icon === name;
            return (
              <button
                key={name}
                type="button"
                aria-label={`Ikon ${name}`}
                aria-pressed={selected}
                onClick={() => setIcon(name)}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-lg border transition",
                  selected ? "border-primary" : "border-border hover:bg-background",
                )}
                style={selected ? { color, backgroundColor: `${color}1a` } : undefined}
              >
                <Icon className="size-5" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
        <Link href="/categories" className={buttonClass("ghost")}>Batal</Link>
      </div>
    </form>
  );
}
