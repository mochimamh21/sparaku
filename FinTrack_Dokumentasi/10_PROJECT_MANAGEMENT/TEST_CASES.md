# FinTrack — Test Cases

**Versi:** 1.0  
**Status:** Baseline pengujian MVP

Gunakan ID test case berikut pada unit, integration, RLS, dan E2E test. Nama file dan framework dapat ditentukan saat setup project.

## 1. Authentication

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| AUTH-01 | Register dengan input valid | Akun dibuat / verifikasi berjalan sesuai konfigurasi |
| AUTH-02 | Register dengan email tidak valid | Validasi ditampilkan |
| AUTH-03 | Login dengan kredensial valid | Sesi dibuat dan user masuk |
| AUTH-04 | Login dengan password salah | Gagal tanpa membuat sesi |
| AUTH-05 | Logout | Sesi berakhir |
| AUTH-06 | Akses route privat sebagai guest | Redirect/penolakan akses |
| AUTH-07 | Reset password | Tautan reset dikirim tanpa membocorkan keberadaan email |
| AUTH-08 | Google OAuth callback | Sesi dibuat hanya untuk callback/redirect yang diizinkan |

## 2. Wallet

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| WAL-01 | Buat wallet valid | Wallet tersimpan untuk user aktif |
| WAL-02 | Nama wallet kosong | Ditolak |
| WAL-03 | Saldo awal tidak valid | Ditolak |
| WAL-04 | Buat wallet kedua | Masing-masing saldo terpisah |
| WAL-05 | Arsipkan wallet | Wallet tidak muncul sebagai pilihan transaksi baru sesuai aturan |
| WAL-06 | Akses wallet user lain | Ditolak oleh RLS |

## 3. Transactions dan saldo

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| TX-01 | Buat income | Saldo wallet bertambah tepat |
| TX-02 | Buat expense | Saldo wallet berkurang tepat |
| TX-03 | Nominal nol/negatif | Ditolak |
| TX-04 | Kategori tidak sesuai type | Ditolak |
| TX-05 | Wallet milik user lain | Ditolak |
| TX-06 | Edit transaksi | Saldo hasil hitung mencerminkan data terbaru |
| TX-07 | Hapus transaksi | Saldo hasil hitung menyesuaikan sesuai aturan hapus |
| TX-08 | Filter tanggal | Hanya transaksi dalam rentang terpilih |
| TX-09 | Pagination | Tidak ada duplikasi atau kehilangan record antar halaman |

## 4. Transfer

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| TRF-01 | Transfer valid antar-wallet | Saldo sumber turun dan tujuan naik dengan nominal sama |
| TRF-02 | Transfer ke wallet yang sama | Ditolak |
| TRF-03 | Salah satu wallet milik user lain | Ditolak |
| TRF-04 | Transfer berhasil | Tidak menambah income/expense |
| TRF-05 | Terjadi error saat proses transfer | Tidak ada record parsial |
| TRF-06 | Edit/hapus transfer | Kedua saldo dihitung ulang secara konsisten |

## 5. Category dan budget

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| CAT-01 | Buat kategori pribadi | Kategori tersimpan |
| CAT-02 | Ubah kategori sistem | Ditolak |
| CAT-03 | Gunakan kategori user lain | Ditolak |
| BUD-01 | Buat budget valid | Budget tersimpan |
| BUD-02 | End date sebelum start date | Ditolak |
| BUD-03 | Expense sesuai kategori dan periode | Actual bertambah |
| BUD-04 | Income atau transfer | Tidak menambah actual |
| BUD-05 | Expense di luar periode | Tidak menambah actual |
| BUD-06 | Budget wallet tertentu | Hanya expense dari wallet tersebut dihitung |

## 6. Dashboard, report, dan export

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| DASH-01 | User belum punya transaksi | Empty state tampil |
| DASH-02 | Ringkasan periode | Total sesuai transaksi sumber |
| DASH-03 | Ada transfer | Tidak masuk total income/expense |
| REP-01 | Filter laporan tanggal | Agregat sesuai rentang |
| CSV-01 | Export transaksi | Hanya data user aktif |
| CSV-02 | Export dengan filter | Hanya baris sesuai filter |
| CSV-03 | Teks berawalan formula spreadsheet | Dinetralkan untuk mencegah formula injection |

## 7. Security dan regression

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| SEC-01 | User A membaca data user B | Ditolak oleh RLS |
| SEC-02 | User A mengubah data user B | Ditolak oleh RLS |
| SEC-03 | Guest query tabel privat | Tidak mendapat data |
| SEC-04 | Client mencoba mengirim user_id lain | Diabaikan/ditolak; identitas dari sesi |
| SEC-05 | Cari service role di bundle client | Tidak ditemukan |
| REG-01 | Income + expense + transfer kombinasi | Semua saldo wallet benar |
| REG-02 | Dashboard dibandingkan dengan transaksi sumber | Angka konsisten |
| REG-03 | Budget dibandingkan dengan expense sumber | Angka konsisten |

## 8. Strategi test

- **Unit:** fungsi perhitungan saldo, agregasi, validasi nominal, date range, dan formatting.
- **Integration:** Server Actions, Supabase queries, RPC transfer, dan constraints.
- **RLS:** jalankan query menggunakan dua user berbeda.
- **E2E:** register/login, membuat wallet, mencatat income/expense, transfer, membuat budget, melihat report, logout.
- **Regression:** jalankan suite setelah perubahan schema atau aturan transaksi.

Jangan menggunakan data finansial nyata untuk test. Siapkan fixture dummy yang dapat di-reset.
