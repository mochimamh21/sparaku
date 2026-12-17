import { LogOut } from "lucide-react";
import { connection } from "next/server";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProfileForm } from "@/features/settings/components/ProfileForm";
import { PasswordForm } from "@/features/settings/components/PasswordForm";
import { signOut } from "@/features/auth/actions";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

const PREFERENCES = [
  { label: "Bahasa", value: "Bahasa Indonesia" },
  { label: "Mata Uang Default", value: "IDR (Rupiah)" },
  { label: "Zona Waktu", value: "Asia/Jakarta (WIB)" },
];

export default async function SettingsPage() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const email = user?.email ?? "";
  const meta = user?.user_metadata ?? {};
  const fullName =
    (meta.full_name as string) || (meta.name as string) || email.split("@")[0] || "";
  const avatarUrl = (meta.avatar_url as string) || (meta.picture as string) || "";
  const initial = (fullName[0] ?? "P").toUpperCase();

  return (
    <div className="space-y-6">
      <PageHeader title="Pengaturan" description="Profil akun, preferensi tampilan, dan keamanan." />

      <div className="grid items-start gap-6 lg:grid-cols-2">
      <Card className="space-y-5">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- avatar eksternal (Google)
            <img src={avatarUrl} alt="" referrerPolicy="no-referrer" className="size-16 rounded-full object-cover" />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-full bg-primary-container text-xl font-bold text-on-primary-container">
              {initial}
            </span>
          )}
          <div>
            <h2 className="text-lg font-bold text-ink">Informasi Profil</h2>
            <p className="text-sm text-ink-soft">
              {avatarUrl ? "Foto diambil dari akun Google." : "Tambahkan nama tampilanmu."}
            </p>
          </div>
        </div>
        <ProfileForm fullName={fullName} email={email} />
      </Card>

      <div className="space-y-6">
      <Card className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-ink">Preferensi Tampilan &amp; Format</h2>
          <p className="text-sm text-ink-soft">Tetap pada pengaturan MVP saat ini.</p>
        </div>
        <dl className="divide-y divide-border">
          {PREFERENCES.map((p) => (
            <div key={p.label} className="flex items-center justify-between py-3">
              <dt className="text-sm text-ink-soft">{p.label}</dt>
              <dd className="text-sm font-medium text-ink">{p.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="space-y-5">
        <div>
          <h2 className="text-lg font-bold text-ink">Sesi &amp; Keamanan</h2>
          <p className="text-sm text-ink-soft">Perbarui kata sandi atau keluar dari akun.</p>
        </div>
        <PasswordForm />
        <div className="border-t border-border pt-4">
          <form action={signOut}>
            <button type="submit" className={buttonClass("ghost")}>
              <LogOut className="size-4" /> Keluar dari akun
            </button>
          </form>
        </div>
      </Card>
      </div>
      </div>
    </div>
  );
}
