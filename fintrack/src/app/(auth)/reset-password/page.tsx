import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

// Dibuka dari tautan recovery email (via /auth/confirm yang sudah membuat sesi).
export default function ResetPasswordPage() {
  return (
    <>
      <div className="text-center">
        <h1 className="text-2xl font-bold text-ink">Password baru</h1>
        <p className="mt-1 text-sm text-ink-soft">Masukkan password baru untuk akunmu.</p>
      </div>
      <ResetPasswordForm />
    </>
  );
}
