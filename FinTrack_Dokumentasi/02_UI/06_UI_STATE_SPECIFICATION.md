# FinTrack — UI State Specification

## 1. Tujuan
Mendefinisikan state yang wajib dirancang pada seluruh halaman dan komponen data.

## 2. State standar
Setiap fitur data setidaknya menangani:
1. Initial/loading.
2. Success dengan data.
3. Empty tanpa data.
4. Empty akibat filter.
5. Validation error.
6. Server/network error.
7. Unauthorized/unauthenticated.
8. Disabled atau read-only bila relevan.

## 3. Loading
- Gunakan skeleton untuk area konten yang bentuknya dapat diprediksi.
- Gunakan spinner pada tombol saat mutasi.
- Hindari layar kosong tanpa penjelasan.
- Jangan membuat angka finansial sementara terlihat sebagai angka final.

## 4. Empty state
Contoh:
- Belum ada transaksi: jelaskan bahwa transaksi pertama dapat ditambahkan.
- Belum ada wallet: CTA Buat Wallet.
- Belum ada budget: CTA Buat Budget.
- Laporan belum memiliki data: sarankan mengubah rentang tanggal atau menambahkan transaksi.

Empty state akibat filter harus berbeda dari kondisi akun yang benar-benar belum memiliki data.

## 5. Error state
- Gunakan bahasa yang mudah dipahami.
- Berikan tindakan lanjutan yang aman.
- Tampilkan tombol coba lagi bila operasi read dapat diulang.
- Jangan otomatis mengulang operasi finansial yang hasilnya belum diketahui.
- Jangan tampilkan stack trace, SQL, atau secret.

## 6. Success state
- Konfirmasi hanya setelah server mengembalikan hasil sukses.
- Perbarui data terkait.
- Gunakan toast atau inline status.
- Pada transaksi, tampilkan ringkasan tindakan yang berhasil.

## 7. Form state
- Pristine: belum diubah.
- Dirty: ada perubahan.
- Submitting: request berjalan.
- Invalid: ada field error.
- Failed: server menolak atau gagal.
- Submitted: berhasil.

Jika pengguna meninggalkan form yang sudah berubah, pertimbangkan konfirmasi unsaved changes.

## 8. Data visibility
- Sediakan opsi menyembunyikan nominal saldo jika diperlukan.
- Jangan menyimpan data finansial sensitif di URL.
- Saat nominal disembunyikan, layout tidak boleh bergeser secara berlebihan.

## 9. State per fitur
| Fitur | State khusus |
|---|---|
| Auth | verifying email, OAuth redirect, expired session |
| Wallet | no wallet, archived wallet |
| Transaction | saving, transfer processing, delete confirmation |
| Budget | near limit, over budget |
| Reports | no data in range, export processing |
| Profile | saving preferences, upload failure |

## 10. Acceptance criteria
- [ ] Semua halaman data memiliki state standar.
- [ ] Empty state memiliki arahan.
- [ ] Error aman dan dapat dipahami.
- [ ] Success tidak ditampilkan prematur.
- [ ] Loading mencegah aksi ganda.
