# FinTrack

Aplikasi pencatat keuangan pribadi. Next.js (App Router) + TypeScript + Tailwind v4.
Spesifikasi lengkap ada di `../FinTrack_Dokumentasi`.

## Status: fase data dummy

Backend asli (Supabase, auth) **belum** dipasang. Aplikasi berjalan di atas data
contoh in-memory supaya UI bisa dibangun dan dinilai lebih dulu. Yang sudah jadi:

- App shell (sidebar, topbar, bottom nav mobile) + design token FinTrack.
- Halaman **Dashboard**: total saldo, ringkasan income/expense/net bulan berjalan,
  transaksi terbaru, ikhtisar wallet, grafik **arus kas bersih 6 bulan** (SVG
  diverging, tanpa dependensi), dan **empty-state** saat belum ada transaksi.
- Halaman **Transaksi**: daftar penuh, tambah/ubah/hapus (soft delete) untuk
  income, expense, dan transfer, dengan validasi dasar di Server Action.
- Halaman **Wallet**: saldo per wallet + total, serta tambah/ubah/arsip wallet.
- Halaman **Kategori**: kelola kategori income/expense (ikon + warna); kategori
  sistem dibedakan dan tak dapat diubah/hapus pengguna.
- Logika saldo terpusat di `src/lib/data/balance.ts`; setiap mutasi punya
  self-check (`balance`, `mutations`, `wallet-mutations`, `category-mutations`,
  `charts`).

Belum dibangun: filter & detail transaksi; budget; laporan; tooltip chart kaya +
rentang waktu interaktif; konfirmasi saldo negatif (keputusan #7); dan auth.
Item menu yang belum siap ditampilkan sebagai "Segera".

## Menjalankan

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # build produksi (typecheck + lint)
pnpm dlx tsx src/lib/data/balance.check.ts     # self-check logika saldo
pnpm dlx tsx src/lib/data/mutations.check.ts   # self-check create/update/delete
pnpm dlx tsx src/features/dashboard/charts.check.tsx  # self-check seri + chart
```

## Titik tukar ke Supabase

Seluruh UI membaca data lewat **satu pintu**: `src/lib/data/index.ts`
(reads: `getWallets`, `getTransactions`, `getDashboardSummary`, dsb.; writes:
`createTransaction`, `updateTransaction`, `deleteTransaction`). Fungsinya sudah
`async` dengan signature yang akan dipakai versi Supabase. Saat backend masuk:

1. Ganti isi `src/lib/data/index.ts` dengan query Supabase user-scoped (+ RLS).
2. Hapus `src/lib/data/fixtures.ts`.
3. `balance.ts`, komponen, dan halaman **tidak perlu disentuh**.

Struktur folder mengikuti `FinTrack_Dokumentasi/03_FRONTEND/ARCHITECTURE.md §4`.

## Aset

20 aset ilustrasi/maskot terpasang di `public/assets/` sesuai
`FinTrack_Dokumentasi/09_ASSETS/FINTRACK_ASSET_NAMING_GUIDELINE.md §4`
(lowercase-kebab-case, per folder fungsi). Sumber asli ada di
`FinTrack_Dokumentasi/Asset/`. Yang sudah dipakai di UI: `empty-transactions`
pada empty-state dashboard; `fintrack-brand-mascot` sebagai logo (sidebar/topbar,
via `BrandLogo`) dan favicon (`src/app/icon.png`, dikecilkan ke 256px). Sisanya
siap pakai (onboarding, ikhtisar, dsb).
