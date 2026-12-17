import Link from "next/link";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <>
      <div>
        <h1 className="text-lg font-bold text-ink">Lupa password</h1>
        <p className="text-sm text-ink-soft">Kirim tautan reset ke email kamu.</p>
      </div>

      <ForgotPasswordForm />

      <p className="text-center text-sm text-ink-soft">
        <Link href="/login" className="font-medium text-primary hover:underline">Kembali ke Masuk</Link>
      </p>
    </>
  );
}
