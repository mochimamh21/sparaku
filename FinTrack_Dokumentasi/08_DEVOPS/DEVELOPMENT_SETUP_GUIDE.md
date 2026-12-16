# FinTrack — Development Setup Guide

## 1. Tujuan
Panduan untuk menyiapkan workstation developer dan menjalankan FinTrack secara lokal.

## 2. Prasyarat
- Node.js versi LTS yang kompatibel dengan versi Next.js proyek.
- npm (atau package manager yang disepakati tim).
- Git.
- Akun GitHub.
- Proyek Supabase.
- Editor kode seperti Visual Studio Code.

Catat versi Node.js dan package manager pada README agar seluruh developer memakai versi yang konsisten.

## 3. Membuat proyek
```bash
npx create-next-app@latest fintrack
cd fintrack
```
Pilih TypeScript, App Router, dan konfigurasi linting yang disepakati. Tambahkan Tailwind CSS bila belum dipilih.

## 4. Dependency inti
```bash
npm install @supabase/supabase-js @supabase/ssr
```
Tambahkan library form, schema validation, chart, atau icon hanya ketika kebutuhan UI sudah jelas. Hindari memasang dependency yang tidak digunakan.

## 5. Environment lokal
Buat `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```
Nama key dapat mengikuti istilah publishable key yang tersedia pada proyek Supabase. Jangan menaruh service-role key pada variabel `NEXT_PUBLIC_*`.

Buat `.env.example` dengan nama variabel yang sama tetapi tanpa nilai rahasia.

## 6. Struktur direktori yang disarankan
```text
src/
  app/
    (auth)/
      login/
      register/
      forgot-password/
    (dashboard)/
      dashboard/
      transactions/
      wallets/
      budgets/
      reports/
    auth/callback/
  components/
    ui/
    layout/
  features/
    auth/
    wallets/
    transactions/
    categories/
    budgets/
    reports/
  lib/
    supabase/
    validations/
    utils/
  types/
supabase/
  migrations/
  seed.sql
docs/
```
Struktur ini adalah rekomendasi awal; sesuaikan bila proyek sudah memiliki struktur yang berjalan.

## 7. Supabase client
Pisahkan pembuatan client browser dan server. Gunakan helper resmi `@supabase/ssr`, cookie adapter yang sesuai versi Next.js, dan client server untuk operasi yang membutuhkan sesi pengguna.

Jangan membuat satu singleton server client yang berbagi sesi antar-request.

## 8. Menjalankan aplikasi
```bash
npm run dev
```
Buka `http://localhost:3000`.

Perintah umum:
```bash
npm run lint
npm run build
npm run start
```
Tambahkan script test sesuai tooling yang dipilih.

## 9. Git workflow
- `main`: branch stabil.
- `feature/<nama-fitur>`: pengembangan fitur.
- `fix/<nama-masalah>`: perbaikan bug.
- Buat pull request sebelum merge.
- Jalankan lint, test, dan build sebelum merge.
- Jangan commit `.env.local`, token, atau data pengguna.

## 10. Definition of ready
- [ ] Repository sudah dibuat.
- [ ] Developer dapat menjalankan aplikasi lokal.
- [ ] Environment variable tersedia.
- [ ] Supabase project dapat diakses.
- [ ] Migration awal dapat dijalankan.
- [ ] README menjelaskan setup dari nol.
