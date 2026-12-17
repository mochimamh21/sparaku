import Image from "next/image";

// Layout auth dua kolom (gaya Stitch): panel merek + ilustrasi di kiri,
// kartu form (login/register/reset) di kanan. Alur auth tetap per-route.
const bullets = [
  { icon: "/assets/icons/05_dompet.png", label: "Multi-wallet rapi" },
  { icon: "/assets/icons/06_anggaran_budget.png", label: "Kontrol budget" },
  { icon: "/assets/icons/21_target_keuangan.png", label: "Target tabungan" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-background p-4 sm:p-8">
      <div className="grid w-full max-w-5xl grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
        {/* Kiri: merek + ilustrasi */}
        <section className="hidden flex-col justify-between gap-8 rounded-card border border-border bg-primary-container p-10 lg:flex">
          <div className="flex items-center gap-3">
            <Image src="/assets/icons/01_logo_sparaku.png" alt="" width={44} height={44} className="size-11 object-contain" priority />
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-bold text-on-primary-container">Sparáku</span>
              <span className="text-xs font-medium text-on-primary-container/80">Personal Finance Tracker</span>
            </span>
          </div>

          <div className="my-auto flex flex-col items-center gap-6 text-center">
            <Image
              src="/assets/onboarding/welcome-illustration.png"
              alt=""
              width={360}
              height={256}
              className="h-56 w-full max-w-sm object-contain"
            />
            <div className="flex max-w-md flex-col gap-3">
              <h1 className="text-2xl font-bold text-balance text-on-primary-container">
                Kelola keuangan pribadi lebih tenang dan terukur
              </h1>
              <p className="text-pretty text-sm text-on-primary-container/90">
                Pantau saldo di berbagai dompet, atur batas budget bulanan, dan wujudkan target tabungan
                dalam satu tempat yang rapi.
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-3 gap-4 border-t border-on-primary-container/15 pt-4">
            {bullets.map((b) => (
              <li key={b.label} className="flex flex-col items-center gap-2 text-center">
                <Image src={b.icon} alt="" width={28} height={28} className="size-7 object-contain" />
                <span className="text-xs font-semibold text-on-primary-container">{b.label}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Kanan: kartu form */}
        <section className="flex flex-col justify-center gap-6 rounded-card border border-border bg-surface p-8 shadow-[0_8px_30px_rgba(15,23,42,0.045)]">
          <div className="flex flex-col items-center gap-2">
            <Image src="/assets/icons/01_logo_sparaku.png" alt="" width={48} height={48} className="size-12 object-contain" priority />
            <span className="text-xl font-bold text-ink">Sparáku</span>
          </div>
          {children}
        </section>
      </div>
    </main>
  );
}
