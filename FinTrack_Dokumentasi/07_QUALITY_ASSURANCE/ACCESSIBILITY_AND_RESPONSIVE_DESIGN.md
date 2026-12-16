# FinTrack — Accessibility & Responsive Design Checklist

## 1. Tujuan
Memastikan FinTrack dapat digunakan pada desktop, tablet, dan ponsel serta mudah diakses oleh beragam pengguna.

## 2. Responsive behavior
- Desktop: sidebar dan area konten utama.
- Tablet: sidebar dapat dipadatkan atau menjadi drawer.
- Mobile: navigasi ringkas, form satu kolom, tabel menjadi list/card bila diperlukan.
- Hindari horizontal scrolling yang tidak disengaja.
- Tombol dan input memiliki area sentuh yang nyaman.

## 3. Accessibility
- Gunakan elemen HTML semantik.
- Setiap input memiliki label yang terhubung.
- Tombol memiliki nama aksi yang jelas.
- Semua fungsi utama dapat dioperasikan dengan keyboard.
- Focus indicator tidak dihilangkan.
- Modal mengelola focus dan dapat ditutup dengan keyboard.
- Gambar informatif memiliki alt text; gambar dekoratif memakai alt kosong.
- Jangan menyampaikan status hanya melalui warna.

## 4. Kontras dan warna
- Pastikan teks dan elemen interaktif memiliki kontras yang memadai.
- Warna income/expense dilengkapi label atau ikon, bukan warna saja.
- Jangan memakai warna yang menjadi satu-satunya pembeda status.
- Pertahankan identitas visual ceria dan colorful sesuai UI/UX guideline; hindari pink dan purple.

## 5. Form finansial
- Tampilkan format nominal yang mudah dibaca.
- Jelaskan mata uang.
- Tampilkan error dekat field terkait.
- Jangan menghapus input ketika validasi gagal.
- Pastikan urutan tab logis.

## 6. Data table dan chart
- Tabel memiliki header yang jelas.
- Sediakan ringkasan teks untuk chart penting.
- Informasi tidak boleh hanya tersedia melalui hover.
- Pada mobile, prioritaskan informasi penting dan sediakan detail melalui halaman/detail view.

## 7. Checklist
- [ ] Uji lebar layar mobile kecil, tablet, desktop.
- [ ] Uji navigasi keyboard.
- [ ] Uji zoom browser.
- [ ] Uji kontras.
- [ ] Uji screen reader dasar.
- [ ] Uji modal, dropdown, dan form.
