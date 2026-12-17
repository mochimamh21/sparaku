import { createBrowserClient } from "@supabase/ssr";

// Supabase client untuk komponen client (browser). Sesi tersimpan di cookie.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
