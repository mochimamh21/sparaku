import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

// Tampil saat pengguna belum punya transaksi sama sekali (PAGE_LAYOUT §5).
// Ketika Supabase masuk, ini adalah layar pertama setiap akun baru.
// Ilustrasi: empty-transactions (09_ASSETS, aset khusus empty state transaksi).
export function DashboardEmpty() {
  return (
    <Card className="flex flex-col items-center gap-4 py-14 text-center">
      <Image
        src="/assets/empty-states/empty-transactions.png"
        alt="Belum ada transaksi"
        width={176}
        height={176}
        className="h-auto w-44"
        priority
      />
      <div>
        <h2 className="text-lg font-bold text-ink">Mulai catat keuanganmu</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">
          Belum ada transaksi. Tambahkan pemasukan atau pengeluaran pertamamu untuk
          melihat ringkasan dan arus kas di sini.
        </p>
      </div>
      <Link href="/transactions/new" className={buttonClass("primary")}>
        <Plus className="size-4" /> Tambah transaksi pertama
      </Link>
    </Card>
  );
}
