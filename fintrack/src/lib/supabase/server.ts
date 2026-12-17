import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Supabase client untuk Server Component, Server Action, dan Route Handler.
// Sesi dibaca dari cookie request; penulisan cookie dari Server Component akan
// gagal diam-diam (ditangkap) karena refresh sesi dijalankan proxy.ts.
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Dipanggil dari Server Component (cookie read-only) — abaikan;
            // proxy.ts yang menyegarkan cookie sesi.
          }
        },
      },
    },
  );
}
