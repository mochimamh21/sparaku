# FinTrack — Authorization Matrix

**Versi:** 1.0  
**Status:** Draft MVP

FinTrack MVP menggunakan satu peran aplikasi utama: pengguna terautentikasi. Tidak ada panel admin produk dalam scope MVP. Kategori sistem merupakan data referensi yang dikelola melalui migration/operasional, bukan role admin di UI.

## 1. Matriks akses

| Resource | Guest | Authenticated owner | Other user |
|---|---:|---:|---:|
| Halaman publik/login/register | Baca | Baca | Baca |
| Profile sendiri | Tidak | CRUD terbatas | Tidak |
| Wallet sendiri | Tidak | CRUD/arsip | Tidak |
| Kategori sistem | Tidak | Baca | Tidak melalui akses privat |
| Kategori pribadi | Tidak | CRUD milik sendiri | Tidak |
| Transaksi sendiri | Tidak | CRUD milik sendiri | Tidak |
| Budget sendiri | Tidak | CRUD milik sendiri | Tidak |
| Dashboard/laporan sendiri | Tidak | Baca | Tidak |
| CSV sendiri | Tidak | Export | Tidak |
| Data fitur lanjutan | Tidak | Sesuai fitur saat aktif | Tidak |

## 2. Prinsip otorisasi

1. **Deny by default**: akses tidak diberikan kecuali ada policy yang mengizinkan.
2. Identitas berasal dari sesi Supabase yang diverifikasi di server.
3. `user_id` dari browser tidak boleh menentukan kepemilikan record.
4. Setiap operasi memeriksa kepemilikan record dan relasi yang dirujuk.
5. RLS adalah lapisan wajib, bukan pengganti validasi bisnis.
6. Tombol tersembunyi atau route yang tidak ditampilkan bukan kontrol keamanan.

## 3. Aturan per resource

### Wallet
- User hanya dapat melihat wallet miliknya.
- User hanya dapat mengubah atau mengarsipkan wallet miliknya.
- Wallet yang sudah digunakan transaksi tidak dihapus permanen secara sembarang.
- Wallet terarsip tidak tersedia untuk transaksi baru kecuali aturan produk mengizinkan.

### Category
- Kategori sistem dapat dibaca semua user terautentikasi.
- Kategori sistem tidak dapat dibuat/diubah/dihapus melalui aksi user.
- Kategori privat hanya dapat diakses pemilik.
- Referensi kategori pada transaksi harus cocok dengan tipe transaksi.

### Transaction
- User hanya dapat membaca, mengubah, dan menghapus transaksi miliknya.
- Semua wallet yang dirujuk harus milik user yang sama.
- Kategori harus kategori sistem yang sesuai atau kategori privat milik user.
- Transfer wajib memiliki dua wallet milik user yang sama.

### Budget
- User hanya dapat mengelola budget miliknya.
- Wallet dan kategori cakupan harus valid dan dimiliki user yang sama, kecuali kategori sistem.
- Nilai actual tidak boleh diubah langsung sebagai pengganti transaksi sumber.

## 4. Pengujian akses wajib

Gunakan dua akun uji, A dan B.

- [ ] A tidak dapat SELECT wallet milik B.
- [ ] A tidak dapat UPDATE atau DELETE transaksi milik B.
- [ ] A tidak dapat membuat transaksi dengan wallet milik B.
- [ ] A tidak dapat mengaitkan budget dengan wallet milik B.
- [ ] A tidak dapat mengubah kategori sistem.
- [ ] Mengubah UUID di request tidak memberi akses ke record user lain.
- [ ] Guest tidak dapat membaca tabel privat.
- [ ] Query yang tidak lolos RLS tidak membocorkan keberadaan data user lain.

## 5. Catatan

Matriks ini perlu diterjemahkan menjadi RLS policies dan pengujian database nyata. Jangan menganggap dokumentasi ini sebagai pengganti implementasi policy.
