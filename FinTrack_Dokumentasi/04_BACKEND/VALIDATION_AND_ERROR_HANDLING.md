# FinTrack — Validation & Error Handling Standard

## 1. Tujuan
Menetapkan aturan validasi input dan pola penanganan error yang konsisten di seluruh fitur.

## 2. Prinsip
- Validasi dilakukan di client untuk UX dan di server untuk keamanan.
- Server adalah sumber keputusan akhir.
- Gunakan schema validation terpusat (misalnya Zod).
- Pesan error harus jelas, singkat, dan tidak membocorkan detail database.
- Jangan mengubah error menjadi sukses palsu.

## 3. Aturan validasi domain

### Wallet
- Nama wajib diisi dan memiliki batas panjang.
- Jenis wallet harus termasuk enum yang diizinkan.
- Saldo awal harus numerik dan mengikuti aturan nominal.
- Mata uang MVP adalah IDR.
- Wallet yang dipakai transaksi tidak boleh dihapus tanpa kebijakan yang jelas.

### Transaction
- Tipe hanya `INCOME`, `EXPENSE`, atau `TRANSFER`.
- Nominal harus lebih besar dari nol.
- Tanggal harus valid.
- Wallet harus dimiliki user aktif.
- Kategori harus dimiliki user aktif dan sesuai tipe transaksi bila aturan tersebut diterapkan.
- Kecukupan saldo **bukan** aturan validasi: transaksi tidak pernah ditolak karena saldo kurang. Server menghitung saldo setelah transaksi untuk menentukan perlu-tidaknya peringatan `INSUFFICIENT_BALANCE`, lalu UI meminta konfirmasi. Lihat keputusan #7 di `BUSINESS_LOGIC.md` §19.1.
- Transfer memerlukan wallet sumber dan tujuan yang berbeda.
- Transfer tidak boleh memiliki kategori income/expense kecuali desain domain secara eksplisit mengizinkan.
- Catatan memiliki batas panjang.

### Budget
- Periode harus valid dan memiliki tanggal mulai/akhir yang konsisten.
- Nilai anggaran harus lebih besar dari nol.
- Kategori harus kategori pengeluaran.
- Cegah duplikasi budget sesuai aturan unik yang dipilih.

### CSV export
- Batasi rentang tanggal dan ukuran hasil bila diperlukan.
- Escape delimiter, quote, dan newline dengan benar.
- Jangan memasukkan formula berbahaya ke CSV; netralkan nilai yang diawali karakter formula spreadsheet seperti `=`, `+`, `-`, atau `@` sesuai strategi export.

## 4. Format error aplikasi
Gunakan struktur konseptual:
```ts
type AppError = {
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
};
```
Jangan mengirim stack trace atau query SQL ke browser.

Kode yang disarankan:
| Kode | Makna |
|---|---|
| `VALIDATION_ERROR` | Input tidak valid |
| `UNAUTHENTICATED` | Sesi tidak tersedia |
| `FORBIDDEN` | Tidak memiliki akses |
| `NOT_FOUND` | Data tidak ditemukan |
| `CONFLICT` | Konflik data/duplikasi |
| `INSUFFICIENT_BALANCE` | **Peringatan, bukan penolakan.** Saldo wallet akan menjadi negatif; transaksi tetap boleh disimpan setelah pengguna mengonfirmasi (keputusan #7, `BUSINESS_LOGIC.md` §19.1) |
| `INTERNAL_ERROR` | Kesalahan tidak terduga |

## 5. UX error
- Tampilkan error field dekat input terkait.
- Pertahankan input yang sudah diisi ketika validasi gagal.
- Gunakan toast untuk status singkat.
- Gunakan halaman error untuk kegagalan tingkat halaman.
- Sediakan empty state yang membedakan belum ada data dengan kegagalan memuat data.
- Tombol submit harus memiliki loading state dan mencegah submit ganda.

## 6. Logging
- Catat error teknis pada server dengan correlation/request ID bila tersedia.
- Jangan log password, token, session cookie, atau detail finansial yang tidak diperlukan.
- Pesan untuk pengguna harus aman; detail teknis hanya pada log server dengan akses terbatas.

## 7. Retry dan idempotensi
- Jangan retry mutasi finansial secara membabi buta.
- Operasi transfer harus atomik.
- Pertimbangkan idempotency key jika ada kemungkinan request dikirim ulang oleh jaringan atau integrasi eksternal.
- Setelah timeout, periksa status operasi sebelum mengulang transaksi.

## 8. Checklist
- [ ] Schema validasi dipakai pada semua Server Actions.
- [ ] Validasi kepemilikan dilakukan server-side.
- [ ] Error database dipetakan ke pesan aplikasi.
- [ ] Form memiliki loading, success, dan error state.
- [ ] Mutasi finansial tidak menghasilkan duplikasi saat request diulang.
