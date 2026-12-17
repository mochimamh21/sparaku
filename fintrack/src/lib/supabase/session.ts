import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Halaman yang boleh diakses tanpa sesi.
const PUBLIC_PREFIXES = ["/login", "/register", "/forgot-password", "/reset-password", "/auth"];
// Halaman auth yang pengguna yang SUDAH login tak perlu lihat (dialihkan ke dashboard).
// /reset-password dikecualikan: pengguna recovery sudah ber-sesi dan butuh halaman ini.
const AUTHED_AWAY_PREFIXES = ["/login", "/register", "/forgot-password"];

// Segarkan sesi (refresh cookie) + proteksi route. Dipanggil proxy.ts tiap request.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Jangan sisipkan logika antara createServerClient dan getUser (dok Supabase):
  // bisa menyebabkan logout acak / sesi putus.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PREFIXES.some((p) => path === p || path.startsWith(p + "/") || path.startsWith(p));

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  if (user && AUTHED_AWAY_PREFIXES.some((p) => path.startsWith(p))) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return response;
}
