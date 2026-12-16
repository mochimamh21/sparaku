# FinTrack — Non-Functional Requirements

**Versi:** 1.0  
**Status:** Target kualitas MVP

Persyaratan ini mendefinisikan kualitas aplikasi selain perilaku fitur. Angka target adalah sasaran awal yang perlu divalidasi pada lingkungan deployment.

## 1. Performance

- Halaman utama harus menampilkan konten inti tanpa menunggu seluruh grafik selesai.
- Hindari query N+1 dan pengambilan seluruh transaksi tanpa pagination.
- Daftar transaksi menggunakan pagination atau strategi infinite loading dengan batas.
- Dashboard dan report menggunakan agregasi database bila dataset membesar.
- Target awal: halaman utama terasa responsif pada koneksi broadband umum; ukur dengan Lighthouse dan Web Vitals sebelum rilis.
- Gunakan skeleton/loading state untuk operasi asynchronous.

## 2. Security dan privacy

- RLS aktif untuk semua tabel privat.
- Verifikasi user di server untuk setiap mutasi.
- Secret server tidak pernah dikirim ke browser.
- Gunakan HTTPS di production.
- Jangan mencatat password, token, atau detail finansial sensitif ke log.
- Batasi input, panjang teks, ukuran upload, dan frekuensi endpoint publik bila diperlukan.
- Jangan menampilkan stack trace kepada pengguna.

## 3. Reliability dan data integrity

- Transfer harus atomik.
- Saldo wallet berasal dari saldo awal dan transaksi yang valid.
- Nominal uang memakai decimal/numeric.
- Foreign key, check constraint, dan RLS menjaga integritas di database.
- Error saat mutasi tidak boleh meninggalkan keadaan parsial.
- Migration harus dapat dilacak dan diterapkan berurutan.

## 4. Usability dan accessibility

- Layout mendukung desktop, tablet, dan mobile.
- Semua fungsi utama dapat dioperasikan dengan keyboard.
- Form memiliki label, pesan error yang terhubung, dan focus state.
- Kontras teks dan kontrol harus memenuhi target WCAG 2.1 AA sejauh memungkinkan.
- Informasi tidak disampaikan hanya melalui warna.
- Format angka dan tanggal konsisten serta mudah dipahami.

## 5. Maintainability

- Gunakan TypeScript strict mode.
- Pisahkan UI, domain logic, dan akses data.
- Validasi input menggunakan schema terpusat.
- Hindari duplikasi perhitungan saldo dan budget.
- Gunakan migration untuk perubahan database.
- Tambahkan test pada fungsi keuangan kritis.
- Dokumentasikan keputusan arsitektur yang berdampak besar.

## 6. Compatibility

- Prioritaskan versi stabil browser modern: Chrome, Edge, Firefox, dan Safari.
- Layout harus usable pada viewport mobile umum.
- Hindari ketergantungan pada fitur browser eksperimental.
- Uji OAuth callback pada localhost, preview, dan production.

## 7. Observability

- Catat error teknis secara aman tanpa data sensitif.
- Gunakan request/correlation ID bila diperlukan.
- Pantau error runtime dan kegagalan deployment.
- Sediakan cara mengidentifikasi kegagalan mutasi tanpa mengungkap data pengguna.

## 8. Release gate

- [ ] Build production sukses.
- [ ] TypeScript dan lint sukses.
- [ ] Test kritis lulus.
- [ ] RLS dan isolasi data diuji.
- [ ] Tidak ada secret di client bundle.
- [ ] Transfer atomik teruji.
- [ ] Tampilan responsive dan keyboard diuji.
- [ ] Backup/recovery plan ditinjau.
