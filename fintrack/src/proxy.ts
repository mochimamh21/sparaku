import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/session";

// Next 16: konvensi `middleware` diganti `proxy`. Menyegarkan sesi Supabase +
// proteksi route tiap request (kecuali aset statis via matcher).
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // Semua path kecuali file statis Next & aset gambar publik.
    "/((?!_next/static|_next/image|favicon.ico|icon.png|assets/|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)",
  ],
};
