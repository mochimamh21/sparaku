# FinTrack — Deployment & Release Guide

## 1. Arsitektur deployment
- Next.js application: Vercel.
- Database dan Auth: Supabase.
- Source control: GitHub.
- Production dan preview deployment dikelola terpisah.

## 2. Environment
Siapkan environment variable yang diperlukan pada Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` atau publishable key sesuai konfigurasi proyek.

Tambahkan secret server-only hanya jika memang diperlukan. Jangan pernah mengirim service-role key ke browser.

## 3. Supabase production
- Buat project production terpisah dari development bila memungkinkan.
- Jalankan migration yang sudah direview.
- Aktifkan RLS dan policies.
- Konfigurasikan Auth URL, Site URL, redirect URL, email, dan Google OAuth.
- Periksa backup dan kebijakan retensi sesuai kebutuhan proyek.

## 4. Vercel
1. Hubungkan repository GitHub.
2. Pilih framework Next.js.
3. Masukkan environment variables untuk Preview dan Production.
4. Deploy preview terlebih dahulu.
5. Uji authentication callback dan operasi database.
6. Promote/merge ke production setelah checklist terpenuhi.

## 5. Release workflow
- Buat branch fitur.
- Pull request dan code review.
- CI menjalankan lint, type check, test, dan build.
- Review migration database.
- Deploy preview.
- Uji smoke test.
- Merge ke main.
- Verifikasi production.

## 6. Database migration
- Migration harus tersimpan di `supabase/migrations/`.
- Jangan melakukan perubahan schema manual di production tanpa migration yang tercatat.
- Backup sebelum perubahan berisiko.
- Rencanakan rollback atau forward-fix.
- Uji migration pada environment staging/development terlebih dahulu.

## 7. Smoke test pasca-deploy
- [ ] Halaman utama dapat dibuka.
- [ ] Register/login berjalan.
- [ ] OAuth callback kembali ke domain benar.
- [ ] Dashboard memuat data user.
- [ ] Create income dan expense berjalan.
- [ ] Transfer atomik.
- [ ] Budget dan report sesuai.
- [ ] CSV export dapat diunduh.
- [ ] User tidak dapat mengakses data user lain.

## 8. Monitoring dan insiden
- Pantau error aplikasi dan log deployment.
- Jangan memasukkan data sensitif ke log.
- Catat waktu, dampak, dan langkah mitigasi insiden.
- Jika terjadi kesalahan transaksi, hentikan perubahan berisiko dan verifikasi data sebelum melakukan koreksi.

## 9. Rollback
Rollback aplikasi tidak otomatis membatalkan migration database. Evaluasi kompatibilitas schema sebelum rollback aplikasi. Untuk perubahan database, siapkan strategi forward-fix atau migration kompensasi.
