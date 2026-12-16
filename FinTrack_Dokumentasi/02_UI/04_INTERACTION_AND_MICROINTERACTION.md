# FinTrack — Interaction & Microinteraction Specification

## 1. Tujuan
Menetapkan perilaku interaksi agar UI terasa responsif, dapat diprediksi, dan aman untuk operasi keuangan.

## 2. Prinsip
- Feedback harus muncul setelah aksi pengguna.
- Jangan memberi kesan transaksi berhasil sebelum server mengonfirmasi.
- Hindari animasi yang menghambat tugas.
- Gunakan pola interaksi yang konsisten.
- Operasi finansial harus memiliki status yang jelas.

## 3. Button behavior
- Primary: satu aksi utama per area.
- Secondary: aksi pendamping.
- Danger: hapus atau tindakan destruktif.
- Loading: tampilkan progress dan cegah submit ganda.
- Disabled: jelaskan kondisi bila tidak jelas.

## 4. Form behavior
- Validasi ringan dapat berjalan saat blur atau submit.
- Validasi server tetap wajib.
- Pertahankan input ketika gagal.
- Fokuskan field error pertama bila sesuai.
- Tampilkan error dekat field.
- Setelah sukses, beri feedback dan arahkan sesuai alur.
- Jangan mengosongkan form sebelum server memastikan mutasi berhasil.

## 5. Transaction interaction
1. Pengguna memilih tipe transaksi.
2. Form menampilkan field sesuai tipe.
3. Pengguna memasukkan nominal dan detail.
4. Sistem memvalidasi input.
5. Pengguna menekan Simpan.
6. Tombol masuk loading state.
7. Server memverifikasi sesi, kepemilikan, dan aturan bisnis.
8. Setelah sukses, UI memperbarui daftar dan saldo.
9. Tampilkan konfirmasi sukses.

Untuk transfer, tampilkan wallet sumber dan tujuan dengan jelas sebelum konfirmasi.

## 6. Delete/archive confirmation
Dialog harus menyebut objek yang akan dihapus/diarsipkan dan dampak yang relevan. Jangan menggunakan tombol konfirmasi ambigu seperti “OK”; gunakan label tindakan seperti “Hapus transaksi”.

## 7. Search and filter
- Filter aktif ditampilkan sebagai chip atau ringkasan.
- Sediakan reset filter.
- Pertahankan filter pada URL bila bermanfaat.
- Debounce pencarian teks jika request berjalan saat mengetik.
- Tampilkan empty state khusus ketika tidak ada hasil filter.

## 8. Feedback
- Toast success untuk tindakan singkat.
- Inline error untuk field.
- Banner untuk masalah halaman.
- Dialog untuk konfirmasi berisiko.
- Skeleton untuk pemuatan konten.
Jangan tampilkan detail SQL atau stack trace.

## 9. Motion guideline
- Durasi umum 150–250 ms.
- Gunakan easing sederhana.
- Animasi masuk/keluar tidak boleh mengganggu pembacaan data.
- Hormati `prefers-reduced-motion`.
- Hindari parallax atau animasi dekoratif berat.

## 10. Accessibility
- Semua aksi dapat dicapai keyboard.
- Focus state terlihat.
- Dialog mengelola fokus.
- Status diumumkan dengan mekanisme aksesibel.
- Jangan bergantung pada hover saja.

## 11. Acceptance checklist
- [ ] Semua aksi memiliki feedback.
- [ ] Mutasi tidak menunjukkan sukses prematur.
- [ ] Submit ganda dicegah.
- [ ] Dialog destruktif jelas.
- [ ] Loading, empty, error, success tersedia.
- [ ] Motion tidak menghalangi penggunaan.
