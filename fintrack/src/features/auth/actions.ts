"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface AuthState {
  error?: string;
  message?: string;
}

const MIN_PASSWORD = 8;

// Origin absolut untuk redirect email/OAuth (dibutuhkan Supabase).
async function getOrigin(): Promise<string> {
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

const emailOf = (f: FormData) => String(f.get("email") ?? "").trim().toLowerCase();
const passwordOf = (f: FormData) => String(f.get("password") ?? "");

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = emailOf(formData);
  const password = passwordOf(formData);
  if (!email || !password) return { error: "Email dan password wajib diisi." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email atau password salah." }; // pesan generik (§4.3)

  redirect("/dashboard");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = emailOf(formData);
  const password = passwordOf(formData);
  if (!email) return { error: "Email wajib diisi." };
  if (password.length < MIN_PASSWORD) return { error: `Password minimal ${MIN_PASSWORD} karakter.` };
  if (password !== String(formData.get("confirmPassword") ?? "")) {
    return { error: "Konfirmasi password tidak cocok." };
  }

  const supabase = await createClient();
  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) return { error: error.message };

  // Jika verifikasi email aktif, belum ada sesi → minta cek email.
  if (!data.session) return { message: "Cek email kamu untuk tautan verifikasi." };
  redirect("/dashboard");
}

// Dipakai sebagai <form action>: mulai OAuth lalu arahkan browser ke Google.
export async function signInWithGoogle(): Promise<void> {
  const supabase = await createClient();
  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = emailOf(formData);
  if (!email) return { error: "Email wajib diisi." };

  const supabase = await createClient();
  const origin = await getOrigin();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?next=/reset-password`,
  });
  // Selalu generik: jangan bocorkan apakah email terdaftar (§4.3).
  return { message: "Jika email terdaftar, tautan reset telah dikirim." };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = passwordOf(formData);
  if (password.length < MIN_PASSWORD) return { error: `Password minimal ${MIN_PASSWORD} karakter.` };
  if (password !== String(formData.get("confirmPassword") ?? "")) {
    return { error: "Konfirmasi password tidak cocok." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  redirect("/dashboard");
}
