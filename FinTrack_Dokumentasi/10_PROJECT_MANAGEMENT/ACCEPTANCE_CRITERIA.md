# FinTrack — Acceptance Criteria

**Versi:** 1.0  
**Status:** Draft implementasi MVP  
**Acuan:** `FINTRACK_FEATURES.md`, `USER_FLOW.md`, `BUSINESS_LOGIC.md`, `DATABASE_DESIGN.md`

Dokumen ini mendefinisikan kondisi yang harus terpenuhi agar fitur dapat dinyatakan selesai. Kriteria di bawah adalah target produk untuk coding dan QA, bukan bukti bahwa fitur sudah berjalan.

## 1. Aturan umum

- Pengguna yang belum login tidak dapat mengakses halaman atau data privat.
- Pengguna hanya dapat membaca dan mengubah data miliknya.
- Semua input divalidasi di server; validasi UI hanya untuk kenyamanan.
- Nominal disimpan sebagai `numeric(14,2)` dan tidak dihitung menggunakan floating point.
- Format tampilan mata uang MVP adalah IDR.
- Kondisi loading, kosong, berhasil, dan gagal tersedia pada setiap halaman yang mengambil atau mengubah data.
- Mutasi berhasil harus memperbarui tampilan data yang relevan.

## 2. Authentication

### Register
- [ ] Pengguna dapat mendaftar menggunakan email dan password.
- [ ] Email/password yang tidak valid menghasilkan pesan yang dapat dipahami.
- [ ] Pengguna mendapat alur verifikasi email sesuai konfigurasi Supabase.
- [ ] Password tidak pernah disimpan di tabel aplikasi.

### Login dan logout
- [ ] Pengguna dapat login dengan email/password dan Google OAuth.
- [ ] Kredensial salah tidak membuat sesi.
- [ ] Logout mengakhiri sesi dan halaman privat tidak lagi dapat diakses.
- [ ] Callback OAuth hanya menerima redirect URL yang diizinkan.

### Reset password
- [ ] Pengguna dapat meminta tautan reset.
- [ ] Respons tidak mengungkap apakah email terdaftar.
- [ ] Tautan valid membawa pengguna ke form password baru.

## 3. Wallets

- [ ] Pengguna dapat membuat wallet dengan nama, tipe, dan saldo awal.
- [ ] Nama wajib diisi dan nominal saldo awal valid.
- [ ] Pengguna dapat melihat daftar wallet beserta saldo hasil perhitungan.
- [ ] Pengguna dapat mengubah detail wallet sesuai aturan bisnis.
- [ ] Wallet yang memiliki riwayat transaksi dapat diarsipkan.
- [ ] Pengguna tidak dapat mengakses wallet milik akun lain.
- [ ] Saldo wallet sesuai saldo awal ditambah/dikurangi seluruh transaksi yang relevan.

## 4. Categories

- [ ] Kategori sistem dapat dipilih tetapi tidak dapat diubah atau dihapus pengguna.
- [ ] Pengguna dapat membuat, mengubah, dan menghapus kategori pribadinya sesuai batasan relasi.
- [ ] Kategori income hanya tersedia untuk transaksi income; kategori expense hanya untuk expense.
- [ ] Kategori milik pengguna lain tidak dapat dipakai.

## 5. Transactions

### Income dan expense
- [ ] Pengguna dapat membuat transaksi dengan jenis, nominal positif, tanggal, wallet, kategori yang sesuai, dan catatan opsional.
- [ ] Nominal nol atau negatif ditolak.
- [ ] Wallet harus dimiliki pengguna aktif.
- [ ] Transaksi income menambah saldo wallet.
- [ ] Transaksi expense mengurangi saldo wallet.
- [ ] Pengguna dapat melihat, memfilter, membuka detail, dan mengubah transaksi miliknya.
- [ ] Penghapusan mengikuti keputusan produk pada `BUSINESS_LOGIC.md`.

### Transfer
- [ ] Pengguna dapat memilih wallet sumber dan tujuan yang berbeda.
- [ ] Kedua wallet harus dimiliki pengguna aktif.
- [ ] Transfer dibuat sebagai satu transaksi `TRANSFER`.
- [ ] Transfer mengurangi saldo sumber dan menambah saldo tujuan dengan nominal sama.
- [ ] Transfer tidak masuk ke total income atau expense.
- [ ] Kegagalan transfer tidak boleh menghasilkan debit/kredit parsial.
- [ ] Transfer tidak memerlukan kategori.

## 6. Dashboard

- [ ] Ringkasan income, expense, dan net cash flow mengikuti rentang tanggal yang ditampilkan.
- [ ] Transfer tidak dihitung sebagai income atau expense.
- [ ] Total saldo wallet mencerminkan saldo semua wallet aktif sesuai definisi produk.
- [ ] Grafik dan daftar transaksi terbaru konsisten dengan data transaksi.
- [ ] Pengguna tanpa data melihat empty state dan arahan tindakan yang jelas.

## 7. Budgets

- [ ] Pengguna dapat membuat budget dengan nama, limit positif, periode, dan tanggal yang valid.
- [ ] `end_date` tidak boleh lebih awal dari `start_date`.
- [ ] Pengeluaran aktual hanya menghitung transaksi expense yang cocok dengan cakupan dan rentang budget.
- [ ] Income dan transfer tidak dihitung.
- [ ] Progress dan sisa budget dihitung dari data transaksi, bukan angka yang diedit terpisah.
- [ ] Budget pengguna lain tidak dapat dibaca atau diubah.

## 8. Reports dan CSV

- [ ] Laporan dapat difilter berdasarkan rentang tanggal.
- [ ] Total income, expense, dan net sesuai transaksi sumber.
- [ ] Transfer dikecualikan dari income/expense.
- [ ] CSV berisi hanya data pengguna aktif dan mengikuti filter.
- [ ] Nilai CSV aman dari formula injection (misalnya teks diawali `=`, `+`, `-`, atau `@` ditangani).
- [ ] File memiliki header kolom yang jelas dan format tanggal/nominal konsisten.

## 9. Security dan quality gate

- [ ] RLS aktif pada seluruh tabel privat.
- [ ] Pengujian dua akun membuktikan tidak ada akses silang.
- [ ] Tidak ada service-role secret di client bundle atau repository.
- [ ] Error database/internal tidak ditampilkan mentah kepada pengguna.
- [ ] Test unit, integration, RLS, dan E2E untuk alur kritis lulus.
- [ ] Build production dan pemeriksaan TypeScript/lint lulus.
- [ ] Tampilan utama dapat digunakan pada desktop dan mobile.

## 10. Definition of Done

Sebuah fitur dianggap selesai jika:
1. Acceptance criteria fitur terpenuhi.
2. Validasi server dan otorisasi tersedia.
3. Loading, empty, success, dan error state ditangani.
4. Test relevan ditambahkan dan lulus.
5. Tidak ada regresi pada saldo, transfer, dan isolasi data.
6. Dokumentasi terkait diperbarui.
