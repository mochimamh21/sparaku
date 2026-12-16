# FinTrack — Page Layout Specification

## 1. Tujuan
Menjabarkan struktur dan isi setiap halaman agar desain dapat diterjemahkan ke komponen dan implementasi.

## 2. Global application shell
Halaman setelah login menggunakan:
- Sidebar pada desktop.
- Topbar berisi identitas aplikasi, judul/konteks, dan menu profil.
- Area konten utama dengan lebar terkontrol.
- Mobile navigation untuk layar kecil.
- Konten halaman menampilkan title, deskripsi singkat, dan aksi utama.

## 3. Login
Elemen:
- Logo dan nama FinTrack.
- Heading dan penjelasan singkat.
- Email dan password.
- Toggle tampilkan password.
- Tombol login.
- Continue with Google.
- Link forgot password dan register.
State: loading, invalid credentials, network error, email verification.

## 4. Register
Elemen:
- Nama (jika profil awal memerlukannya).
- Email, password, konfirmasi password.
- Persetujuan ketentuan bila tersedia.
- Tombol daftar dan Google sign-up.
State: validasi field, email sudah digunakan, verifikasi email.

## 5. Dashboard
Urutan konten desktop:
1. Page heading dan filter periode.
2. Total balance card.
3. Summary cards: income, expense, net cash flow.
4. Grafik cash flow.
5. Ringkasan budget.
6. Transaksi terbaru.
7. Wallet overview (opsional jika ruang cukup).

Aturan:
- Periode yang dipilih terlihat jelas.
- Transfer tidak dihitung sebagai income atau expense.
- Data kosong memiliki CTA untuk membuat transaksi pertama.
- Angka dan label periode harus konsisten.

## 6. Transactions
Elemen:
- Page header dan tombol Add Transaction.
- Search.
- Filter tanggal, tipe, wallet, kategori.
- Tabel transaksi pada desktop.
- List/card pada mobile.
- Pagination atau load more.
- Detail/edit/delete melalui halaman atau dialog yang sesuai.

Kolom tabel rekomendasi:
Tanggal, Deskripsi, Kategori, Wallet, Tipe, Nominal, Aksi.
Untuk transfer, tampilkan wallet sumber dan tujuan.

## 7. Add/Edit Transaction
Form memiliki pilihan tipe:
- Income: nominal, wallet tujuan, kategori pemasukan, tanggal, catatan.
- Expense: nominal, wallet sumber, kategori pengeluaran, tanggal, catatan.
- Transfer: nominal, wallet sumber, wallet tujuan, tanggal, catatan.

Validasi:
- Nominal lebih besar dari nol.
- Wallet sumber dan tujuan transfer berbeda.
- Semua relasi milik pengguna aktif.
- Dialog konfirmasi jika transaksi membuat saldo wallet negatif ("saldo akan menjadi −Rp X, lanjutkan?"); transaksi disimpan setelah pengguna mengonfirmasi, tidak pernah ditolak (keputusan #7, `BUSINESS_LOGIC.md` §19.1).
- Transfer disimpan secara atomik.

## 8. Wallets
- Ringkasan total saldo.
- Daftar wallet dalam card.
- Tombol tambah wallet.
- Detail wallet menampilkan saldo dan transaksi terkait.
- Edit dan archive/delete mengikuti kebijakan data yang ditetapkan.
- Tampilkan saldo awal dan saldo saat ini secara berbeda.

## 9. Categories
- Pisahkan kategori income dan expense.
- Daftar kategori dengan ikon dan warna.
- Tambah/edit kategori.
- Kategori default sistem dibedakan dari kategori buatan pengguna.
- Jangan izinkan penghapusan kategori yang masih direferensikan tanpa strategi penggantian.

## 10. Budgets
- Filter periode.
- Total budget dan total pemakaian.
- Daftar budget per kategori.
- Progress bar dengan label angka dan status.
- CTA tambah budget.
- Status: aman, mendekati batas, melewati batas.
- Definisi persentase dan periode harus konsisten dengan business logic.

## 11. Reports
- Filter rentang tanggal.
- Ringkasan income, expense, dan net.
- Grafik tren cash flow.
- Breakdown kategori pengeluaran.
- Perbandingan periode bila tersedia.
- Export CSV.
- Transfer dikecualikan dari agregasi income/expense.

## 12. Profile & Settings
- Informasi profil.
- Preferensi tampilan.
- Pengaturan keamanan/password.
- Logout.
- Pengaturan zona waktu atau format tanggal jika fitur tersedia.

## 13. Global states
Setiap halaman data harus mendefinisikan:
- Initial loading.
- Empty state.
- Error state.
- Success feedback.
- Permission/unauthenticated state.
- Responsive behavior.

## 14. Page acceptance criteria
Halaman dianggap siap jika struktur konten, hierarki, CTA, filter, state, responsive, dan aksesibilitas sudah ditentukan serta diuji.
