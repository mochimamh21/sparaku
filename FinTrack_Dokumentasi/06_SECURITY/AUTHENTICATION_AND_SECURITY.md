# FinTrack — Authentication & Security Specification

## 1. Tujuan
Dokumen ini menetapkan rancangan autentikasi, otorisasi, perlindungan data finansial, dan praktik keamanan untuk FinTrack.

## 2. Cakupan MVP
- Registrasi dan login menggunakan email/password.
- Login Google OAuth.
- Logout.
- Lupa password dan reset password.
- Proteksi halaman privat.
- Isolasi data setiap pengguna melalui Supabase Row Level Security (RLS).

## 3. Prinsip keamanan
1. **Default deny**: akses ditolak kecuali kebijakan secara eksplisit mengizinkan.
2. **Server is trusted boundary**: validasi dan pemeriksaan hak akses dilakukan di server.
3. **RLS is mandatory**: seluruh tabel yang menyimpan data pengguna harus memiliki RLS aktif.
4. **Least privilege**: gunakan client dengan hak akses pengguna; jangan gunakan service-role key untuk operasi pengguna biasa.
5. **Never trust client input**: nilai user_id, saldo, kepemilikan wallet, dan relasi tidak boleh dipercaya hanya karena dikirim browser.

## 4. Alur autentikasi

### 4.1 Email/password
1. Pengguna membuka halaman Register.
2. Form mengirim email dan password ke Supabase Auth.
3. Sistem menangani verifikasi email sesuai konfigurasi proyek.
4. Setelah berhasil, pengguna diarahkan ke Dashboard atau halaman verifikasi.
5. Login memvalidasi kredensial melalui Supabase Auth.
6. Logout menghapus sesi aktif dan mengarahkan pengguna ke Login.

### 4.2 Google OAuth
1. Pengguna memilih **Continue with Google**.
2. Aplikasi memulai OAuth melalui Supabase Auth.
3. Google mengembalikan pengguna ke callback URL yang terdaftar.
4. Callback menukar authorization code menjadi sesi.
5. Aplikasi mengarahkan pengguna ke Dashboard.
6. URL localhost dan production harus didaftarkan pada konfigurasi Supabase dan Google Cloud.

### 4.3 Reset password
- Pengguna memasukkan email.
- Sistem mengirim tautan reset melalui Supabase.
- Tautan kembali ke halaman reset password yang diizinkan.
- Password baru harus memenuhi aturan minimum.
- Pesan respons tidak boleh membocorkan apakah email terdaftar.

## 5. Session dan proteksi route
- Gunakan `@supabase/ssr` untuk cookie-based session pada Next.js App Router.
- Gunakan `supabase.auth.getUser()` di server untuk memverifikasi identitas.
- Jangan mengandalkan data session dari browser sebagai satu-satunya pemeriksaan otorisasi.
- Route privat harus mengarahkan pengguna tanpa sesi ke Login.
- Setelah logout, akses ke halaman privat harus ditolak.
- Sesuaikan mekanisme refresh cookie dengan versi Next.js yang digunakan (`proxy.ts` atau `middleware.ts`).

## 6. RLS
Aktifkan RLS untuk tabel privat, misalnya:
- `profiles`
- `wallets`
- `categories`
- `transactions`
- `budgets`
- `savings_goals` jika fitur diaktifkan
- `recurring_transactions` jika fitur diaktifkan

Pola kebijakan dasar:
- SELECT: hanya baris dengan `user_id = auth.uid()`.
- INSERT: `user_id` harus sama dengan `auth.uid()`.
- UPDATE: baris lama dan nilai baru harus tetap dimiliki `auth.uid()`.
- DELETE: hanya pemilik data.
- Tabel relasi harus memverifikasi bahwa wallet, kategori, atau budget yang direferensikan juga milik pengguna yang sama.

Contoh konseptual:
```sql
alter table public.wallets enable row level security;

create policy "wallets_select_own"
on public.wallets for select
using (user_id = auth.uid());

create policy "wallets_insert_own"
on public.wallets for insert
with check (user_id = auth.uid());
```
Kebijakan final wajib disesuaikan dengan skema aktual dan diuji menggunakan dua akun berbeda.

## 7. Perlindungan transaksi finansial
- Transfer antar-wallet dilakukan secara atomik melalui database function/RPC atau transaksi database.
- Jangan membuat transfer dengan dua insert terpisah dari browser.
- Nilai nominal harus divalidasi di server.
- Wallet sumber dan tujuan harus berbeda dan dimiliki pengguna yang sama.
- Jangan menerima saldo akhir dari client sebagai nilai yang akan disimpan.
- Saldo dihitung dari saldo awal dan transaksi yang valid.

## 8. Secret dan konfigurasi
- `NEXT_PUBLIC_SUPABASE_URL` dan publishable/anon key boleh tersedia di browser sesuai desain Supabase.
- `SUPABASE_SERVICE_ROLE_KEY` hanya untuk lingkungan server yang benar-benar memerlukannya; jangan pernah memakai prefix `NEXT_PUBLIC_`.
- Simpan secret pada environment manager Vercel atau secret store lokal.
- Jangan commit `.env.local`.
- Sediakan `.env.example` tanpa nilai rahasia.

## 9. Validasi keamanan tambahan
- Batasi panjang input dan ukuran file.
- Validasi tipe dan ukuran file upload.
- Hindari menampilkan stack trace ke pengguna.
- Jangan menaruh data finansial sensitif di URL, log, atau analytics.
- Terapkan rate limiting pada endpoint yang terekspos publik bila diperlukan.
- Gunakan HTTPS pada production.
- Perbarui dependency secara berkala.

## 10. Checklist sebelum rilis
- [ ] Semua tabel privat mengaktifkan RLS.
- [ ] Kebijakan SELECT/INSERT/UPDATE/DELETE diuji.
- [ ] Dua akun tidak dapat membaca atau mengubah data satu sama lain.
- [ ] Service role key tidak ada di bundle browser atau Git.
- [ ] Route privat memverifikasi user di server.
- [ ] Transfer diuji untuk memastikan atomik.
- [ ] Error tidak membocorkan informasi internal.
- [ ] Redirect OAuth hanya menggunakan URL yang diizinkan.
- [ ] Logout dan reset password diuji.

## 11. Di luar cakupan MVP
MFA, audit log lanjutan, perangkat tepercaya, dan deteksi anomali dapat ditambahkan setelah fitur inti stabil.
