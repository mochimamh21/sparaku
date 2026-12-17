import Link from "next/link";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <>
      <div className="text-center">
        <h1 className="text-2xl font-bold text-ink">Lupa password</h1>
        <p className="mt-1 text-sm text-ink-soft">Kirim tautan reset ke email kamu.</p>
      </div>

      <ForgotPasswordForm />

      <p className="text-center text-sm text-ink-soft">
        <Link href="/login" className="font-medium text-primary hover:underline">Kembali ke Masuk</Link>
      </p>
    </>
  );
}
