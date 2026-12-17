"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const MIN_PASSWORD = 8;

export interface SettingsState {
  error?: string;
  message?: string;
}

export async function updateProfile(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  if (!fullName) return { error: "Nama wajib diisi." };

  const supabase = await createClient();
  // user_metadata.full_name dibaca Topbar; profiles.full_name = sumber turunan.
  const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } });
  if (error) return { error: error.message };

  const { data } = await supabase.auth.getUser();
  if (data.user) {
    await supabase.from("profiles").update({ full_name: fullName }).eq("id", data.user.id);
  }

  refresh();
  return { message: "Profil diperbarui." };
}

export async function changePassword(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < MIN_PASSWORD) return { error: `Password minimal ${MIN_PASSWORD} karakter.` };
  if (password !== String(formData.get("confirmPassword") ?? "")) {
    return { error: "Konfirmasi password tidak cocok." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  return { message: "Password diperbarui." };
}
