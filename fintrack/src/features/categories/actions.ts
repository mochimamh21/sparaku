"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import type { CategoryInput, CategoryType } from "@/types";
import {
  createCategory,
  deleteCategory,
  getCategoryForEdit,
  updateCategory,
} from "@/lib/data";
import { CATEGORY_ICON_NAMES, DEFAULT_COLOR, DEFAULT_ICON } from "./category-meta";

export interface CategoryFormState {
  fieldErrors?: Record<string, string>;
}

const TYPES: CategoryType[] = ["INCOME", "EXPENSE"];

export async function saveCategory(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const fieldErrors: Record<string, string> = {};

  const name = String(formData.get("name") ?? "").trim();
  if (!name) fieldErrors.name = "Nama wajib diisi.";

  const type = String(formData.get("type") ?? "") as CategoryType;
  if (!TYPES.includes(type)) fieldErrors.type = "Jenis tidak sah.";

  const iconRaw = String(formData.get("icon") ?? "");
  const icon = CATEGORY_ICON_NAMES.includes(iconRaw) ? iconRaw : DEFAULT_ICON;
  const colorRaw = String(formData.get("color") ?? "");
  const color = /^#[0-9a-fA-F]{6}$/.test(colorRaw) ? colorRaw : DEFAULT_COLOR;

  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const input: CategoryInput = { name, type, icon, color };
  const id = String(formData.get("id") ?? "");
  if (id) {
    // Kategori sistem tak boleh diubah pengguna.
    const existing = await getCategoryForEdit(id);
    if (!existing || existing.isSystem) return { fieldErrors: { name: "Kategori ini tidak dapat diubah." } };
    await updateCategory(id, input);
  } else {
    await createCategory(input);
  }

  redirect("/categories");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (id) await deleteCategory(id); // layer data sudah menolak kategori sistem
  refresh();
}
