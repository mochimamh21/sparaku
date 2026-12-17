import Link from "next/link";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { GoogleButton } from "@/features/auth/components/GoogleButton";

export default function RegisterPage() {
  return (
    <>
      <div className="text-center">
        <h1 className="text-2xl font-bold text-ink">Daftar</h1>
        <p className="mt-1 text-sm text-ink-soft">Buat akun Sparáku gratis.</p>
      </div>

      <RegisterForm />

      <div className="flex items-center gap-3 text-xs text-ink-soft">
        <span className="h-px flex-1 bg-border" /> atau <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton label="Daftar dengan Google" />

      <p className="text-center text-sm text-ink-soft">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">Masuk</Link>
      </p>
    </>
  );
}
