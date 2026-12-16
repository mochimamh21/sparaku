# FinTrack — Testing & Quality Assurance Plan

## 1. Tujuan
Memastikan fitur finansial benar, aman, konsisten, dan layak dirilis.

## 2. Lapisan pengujian
1. **Unit test**: fungsi perhitungan saldo, validasi, filter, dan format nominal.
2. **Integration test**: Server Actions, database function, dan interaksi Supabase.
3. **RLS/security test**: isolasi data antar-user.
4. **End-to-end test**: alur pengguna dari login sampai laporan.
5. **Manual exploratory test**: responsive layout, aksesibilitas, dan kasus tepi.

## 3. Prioritas skenario MVP

### Authentication
- Register valid dan invalid.
- Login valid dan invalid.
- Google OAuth callback.
- Reset password.
- Route privat tanpa sesi.
- Logout dan akses ulang halaman privat.

### Wallet
- Buat, ubah, dan arsipkan wallet.
- Saldo awal dan saldo berjalan.
- Wallet milik user lain tidak dapat diakses.
- Kebijakan penghapusan wallet yang sudah memiliki transaksi.

### Transaction
- Income menambah saldo wallet.
- Expense mengurangi saldo wallet.
- Transfer mengurangi wallet sumber dan menambah wallet tujuan.
- Transfer tidak dihitung sebagai income atau expense.
- Transfer gagal tidak boleh meninggalkan hanya satu sisi perubahan.
- Nominal nol/negatif ditolak.
- Wallet/kategori milik user lain ditolak.
- Filter tanggal, tipe, wallet, dan kategori bekerja.

### Budget
- Pengeluaran kategori mengakumulasi pemakaian budget.
- Income dan transfer tidak dihitung sebagai pengeluaran budget.
- Periode budget diterapkan dengan benar.
- Batas budget dan kondisi melebihi budget ditampilkan benar.

### Dashboard & reports
- Total income, expense, dan net sesuai transaksi.
- Transfer tidak memengaruhi total income/expense.
- Rentang tanggal benar.
- Data kosong menampilkan empty state.
- Export CSV sesuai filter.

## 4. Contoh invariant saldo
Untuk setiap wallet:
`saldo = saldo_awal + total_income - total_expense + transfer_masuk - transfer_keluar`

Uji dengan data kecil yang hasil akhirnya dapat dihitung manual. Pastikan transaksi yang dibatalkan/dihapus tidak ikut dihitung.

## 5. Pengujian RLS
Gunakan dua akun uji, User A dan User B:
- A hanya dapat membaca wallet dan transaksi A.
- B hanya dapat membaca wallet dan transaksi B.
- A tidak dapat membuat transaksi pada wallet B.
- A tidak dapat mengubah atau menghapus baris milik B.
- Relasi lintas pemilik ditolak.

## 6. Test data
Gunakan data dummy, bukan data finansial nyata. Sediakan seed untuk:
- Dua user uji (dikelola dengan cara aman).
- Beberapa wallet.
- Kategori income dan expense.
- Transaksi income, expense, transfer.
- Budget aktif dan periode berbeda.

## 7. Kriteria kualitas
- Lint lulus.
- Type check lulus.
- Unit dan integration test lulus.
- Build production lulus.
- Tidak ada secret pada repository.
- RLS test lulus.
- Tidak ada bug kritis pada alur transaksi.

## 8. Definition of done
Fitur dianggap selesai jika:
- Acceptance criteria terpenuhi.
- Loading, empty, error, dan success state tersedia.
- Validasi server tersedia.
- Hak akses diuji.
- Test relevan ditambahkan.
- Dokumentasi diperbarui.
