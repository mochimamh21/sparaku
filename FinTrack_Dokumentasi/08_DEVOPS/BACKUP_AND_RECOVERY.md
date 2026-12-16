# FinTrack — Backup & Recovery

**Versi:** 1.0  
**Status:** Panduan operasional awal

Dokumen ini menetapkan prinsip perlindungan dan pemulihan data. Detail retensi, jadwal, dan kemampuan backup mengikuti paket serta konfigurasi Supabase yang digunakan; verifikasi pengaturan aktual sebelum production.

## 1. Data yang perlu dilindungi

- PostgreSQL: profiles, wallets, categories, transactions, budgets, dan tabel aktif lainnya.
- Supabase Auth: identitas dan konfigurasi akun sesuai mekanisme backup/retensi penyedia.
- Supabase Storage: file pengguna jika fitur upload diaktifkan.
- Source code dan SQL migrations: repository GitHub.
- Environment configuration: daftar nama variabel dan prosedur rotasi secret; jangan menyimpan nilai secret dalam dokumentasi.

## 2. Strategi backup

- Aktifkan dan verifikasi backup database yang tersedia pada paket Supabase.
- Untuk kebutuhan pemulihan lebih ketat, tentukan apakah perlu backup terjadwal tambahan atau point-in-time recovery sesuai kemampuan paket.
- Export data penting secara berkala hanya melalui proses yang aman dan terotorisasi.
- Simpan backup di lokasi terpisah dari project/database utama.
- Batasi akses backup kepada pihak yang berwenang.
- Enkripsi backup saat disimpan dan saat dipindahkan.
- Jangan mengandalkan GitHub sebagai backup data transaksi pengguna.

## 3. Migration dan source control

- Semua perubahan schema disimpan sebagai migration SQL.
- Jangan mengedit migration yang sudah diterapkan pada environment bersama; buat migration baru.
- Uji migration pada development/staging sebelum production.
- Backup sebelum perubahan database berisiko.
- Catat versi aplikasi dan migration yang digunakan saat rilis.

## 4. Recovery procedure

1. Identifikasi insiden dan cakupan data yang terdampak.
2. Hentikan sementara operasi yang dapat memperburuk kerusakan jika diperlukan.
3. Tentukan titik pemulihan yang benar dan sumber backup yang tervalidasi.
4. Pulihkan ke environment terisolasi terlebih dahulu bila memungkinkan.
5. Verifikasi jumlah record, relasi, RLS, dan konsistensi saldo.
6. Jalankan smoke test login, wallet, transaksi, transfer, budget, dan report.
7. Alihkan traffic hanya setelah verifikasi.
8. Dokumentasikan penyebab, waktu, dampak, dan tindakan pencegahan.

## 5. Pemeriksaan integritas pasca-pemulihan

- [ ] User dapat login.
- [ ] Relasi profile dan auth tetap benar.
- [ ] Semua wallet yang diharapkan tersedia.
- [ ] Transaksi tidak hilang/terduplikasi.
- [ ] Transfer memiliki pasangan wallet yang valid dalam satu record.
- [ ] Saldo hasil hitung sesuai data transaksi.
- [ ] Budget dan report dapat dihitung kembali.
- [ ] RLS aktif dan diuji.
- [ ] File Storage dapat diakses sesuai hak akses.

## 6. Rencana operasional yang harus ditetapkan

Sebelum production, pemilik project harus menentukan:
- Frekuensi backup tambahan.
- Retensi backup.
- Target Recovery Point Objective (RPO).
- Target Recovery Time Objective (RTO).
- Penanggung jawab pemulihan.
- Lokasi penyimpanan backup dan prosedur akses.
- Jadwal uji restore.

Jangan menyatakan backup berhasil hanya karena konfigurasi terlihat aktif; lakukan uji restore secara berkala.
