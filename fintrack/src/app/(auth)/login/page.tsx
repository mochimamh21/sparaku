import Link from "next/link";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { GoogleButton } from "@/features/auth/components/GoogleButton";

export default function LoginPage() {
  return (
    <>
      <div className="text-center">
        <h1 className="text-2xl font-bold text-ink">Masuk</h1>
        <p className="mt-1 text-sm text-ink-soft">Selamat datang kembali di Sparáku.</p>
      </div>

      <LoginForm />

      <div className="flex items-center gap-3 text-xs text-ink-soft">
        <span className="h-px flex-1 bg-border" /> atau <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton />

      <div className="flex flex-col gap-1 text-center text-sm">
        <Link href="/forgot-password" className="text-ink-soft hover:text-ink">Lupa password?</Link>
        <p className="text-ink-soft">
          Belum punya akun?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">Daftar</Link>
        </p>
      </div>
    </>
  );
}
