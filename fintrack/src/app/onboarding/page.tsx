import Image from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Card } from "@/components/ui/Card";
import { WalletForm } from "@/features/wallets/components/WalletForm";
import { createFirstWallet, skipOnboarding } from "@/features/onboarding/actions";
import { getOnboardingCompleted } from "@/lib/data";

export const instant = false;

export default async function OnboardingPage() {
  await connection();
  if (await getOnboardingCompleted()) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-6 px-4 py-10">
      <header className="flex flex-col items-center gap-3 text-center">
        <Image
          src="/assets/icons/01_logo_sparaku.png"
          alt="Sparáku"
          width={56}
          height={56}
          className="size-14 object-contain"
        />
        <div>
          <h1 className="text-2xl font-bold text-ink">Selamat datang di Sparáku</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Satu langkah lagi — buat wallet pertamamu agar dashboard langsung terisi.
          </p>
        </div>
      </header>

      <Card className="space-y-5">
        <div className="flex items-start gap-3 rounded-card bg-primary-container/60 p-3 text-sm text-on-primary-container">
          <Image
            src="/assets/icons/14_uang_tunai.png"
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0 object-contain"
          />
          <p>
            Catat rekening bank, e-wallet, atau uang tunai utamamu sebagai titik awal.
            Semua nilai dalam <strong>Rupiah (IDR)</strong>. Kamu bisa menambah wallet lain kapan saja.
          </p>
        </div>

        <WalletForm
          action={createFirstWallet}
          submitLabel="Buat wallet & mulai"
          cancel={null}
        />
      </Card>

      <form action={skipOnboarding} className="text-center">
        <button type="submit" className="text-sm font-medium text-ink-soft underline-offset-2 hover:text-ink hover:underline">
          Lewati untuk sekarang
        </button>
      </form>

      <p className="text-center text-xs text-ink-soft">
        Pengaturan ini bisa diubah kapan saja lewat menu Wallet &amp; Pengaturan.
      </p>
    </main>
  );
}
