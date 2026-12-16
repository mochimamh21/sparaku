# FinTrack — Responsive Layout Specification

## 1. Tujuan
Menetapkan perilaku layout pada desktop, tablet, dan mobile.

## 2. Breakpoint rekomendasi
Breakpoint berikut merupakan titik awal; sesuaikan berdasarkan konten dan pengujian:
- Mobile: di bawah 640 px.
- Tablet: 640–1023 px.
- Desktop: 1024 px ke atas.
- Wide desktop: 1440 px ke atas.

## 3. Desktop
- Sidebar tetap terlihat dengan lebar sekitar 240–260 px.
- Topbar konsisten.
- Dashboard memakai grid beberapa kolom.
- Tabel transaksi dapat menampilkan kolom lengkap.
- Form dapat memakai dua kolom jika membantu.

## 4. Tablet
- Sidebar dapat dipadatkan atau dibuka sebagai drawer.
- Grid statistik menjadi dua kolom.
- Form menggunakan satu atau dua kolom sesuai ruang.
- Chart tetap terbaca dan legend tidak bertumpuk.

## 5. Mobile
- Gunakan navigasi ringkas atau drawer/bottom navigation.
- Konten utama satu kolom.
- Statistik menjadi satu atau dua kolom sesuai lebar.
- Tabel kompleks diubah menjadi list/card atau memiliki strategi overflow yang disengaja.
- Tombol aksi utama mudah dijangkau.
- Modal menjadi full-screen/bottom sheet jika lebih nyaman.
- Filter dapat dikelompokkan dalam drawer.
- Hindari ukuran teks terlalu kecil.

## 6. Responsiveness per halaman
| Halaman | Desktop | Mobile |
|---|---|---|
| Dashboard | Grid multi-kolom | Stack cards |
| Transactions | Data table | Transaction cards |
| Transaction form | Form terstruktur | Satu kolom |
| Wallets | Grid wallet | Satu kolom/dua kolom |
| Budgets | List/grid progress | Stack progress cards |
| Reports | Chart berdampingan | Chart bertumpuk |
| Settings | Sidebar setting + panel | Satu kolom |

## 7. Touch target
- Target interaktif idealnya sekitar 44 x 44 px.
- Beri jarak yang cukup antar tombol.
- Jangan meletakkan aksi destruktif terlalu dekat dengan aksi utama.

## 8. Overflow
- Tidak boleh ada horizontal page overflow.
- Tabel boleh memiliki area scroll horizontal jika memang diperlukan, tetapi harus jelas.
- Nominal panjang harus wrap atau memiliki strategi format yang konsisten.
- Modal dan dropdown tidak boleh keluar dari viewport.

## 9. Testing viewport
Uji setidaknya:
- 360 x 800.
- 390 x 844.
- 768 x 1024.
- 1024 x 768.
- 1366 x 768.
- 1440 x 900.

## 10. Acceptance criteria
- [ ] Tidak ada konten terpotong.
- [ ] Navigasi dapat digunakan.
- [ ] Form mudah diisi.
- [ ] Chart terbaca.
- [ ] Tabel memiliki strategi mobile.
- [ ] Touch target memadai.
- [ ] Tidak ada horizontal overflow tak disengaja.
