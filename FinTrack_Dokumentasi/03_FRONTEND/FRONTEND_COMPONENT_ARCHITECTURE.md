# FinTrack — Frontend & Component Architecture

## 1. Tujuan
Menjaga UI konsisten dan memisahkan komponen umum dari logika fitur.

## 2. Prinsip
- Komponen UI reusable tidak menyimpan aturan bisnis finansial.
- Logika domain berada pada feature/service layer atau server-side function.
- Server Components menjadi pilihan awal untuk halaman yang membaca data.
- Client Components hanya untuk interaksi yang membutuhkan state browser.
- Form submit dan mutasi finansial tetap divalidasi di server.

## 3. Struktur komponen
```text
src/components/
  ui/
    button.tsx
    input.tsx
    dialog.tsx
    dropdown.tsx
    badge.tsx
  layout/
    app-sidebar.tsx
    topbar.tsx
    page-header.tsx
    dashboard-shell.tsx
src/features/
  transactions/
    components/
    schemas/
    actions/
    queries/
    types.ts
  wallets/
  budgets/
```

## 4. Komponen layout utama
- `DashboardShell`: kerangka halaman setelah login.
- `AppSidebar`: navigasi utama.
- `Topbar`: profil, notifikasi, dan aksi global.
- `PageHeader`: judul, deskripsi, dan aksi halaman.
- `StatCard`: ringkasan angka.
- `DataTable`: daftar transaksi/wallet.
- `EmptyState`: kondisi belum ada data.
- `LoadingState`: indikator proses.
- `ErrorState`: pesan kegagalan dan opsi mencoba kembali.

## 5. Komponen domain
- `TransactionForm`: input income, expense, atau transfer.
- `TransactionTypeTabs`: pemilih tipe transaksi.
- `WalletCard`: ringkasan wallet.
- `BudgetProgress`: pemakaian anggaran.
- `DateRangeFilter`: filter periode.
- `MoneyDisplay`: format IDR konsisten.

Komponen domain boleh memahami istilah bisnis, tetapi aturan saldo dan otorisasi tetap berada di server/domain layer.

## 6. State dan data fetching
- Hindari menduplikasi state server menjadi state client tanpa kebutuhan.
- Gunakan URL search params untuk filter yang perlu dibagikan atau dipertahankan.
- Tampilkan loading dan error state.
- Revalidate data setelah mutasi berhasil.
- Jangan menghitung angka finansial penting hanya dari data yang belum lengkap di browser.

## 7. Format uang dan tanggal
- Mata uang MVP: IDR.
- Gunakan formatter terpusat (`Intl.NumberFormat`) agar konsisten.
- Tentukan timezone aplikasi secara eksplisit.
- Simpan tanggal/waktu dengan konvensi database yang konsisten dan tampilkan sesuai zona waktu pengguna.

## 8. Design system
Gunakan token warna, spacing, radius, typography, dan elevation dari UI/UX guidelines. Arah visual FinTrack: youthful, cheerful, colorful; hindari pink dan purple.

## 9. Checklist review UI
- [ ] Layout responsive.
- [ ] Focus state terlihat.
- [ ] Label form jelas.
- [ ] Kontras teks memadai.
- [ ] Loading/empty/error state tersedia.
- [ ] Tidak ada komponen yang mengulang aturan bisnis.
- [ ] Komponen reusable memiliki props yang terdefinisi.
