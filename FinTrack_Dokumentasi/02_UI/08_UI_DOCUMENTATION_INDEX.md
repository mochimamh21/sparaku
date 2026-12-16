# FinTrack — UI Documentation Index

Dokumen UI FinTrack dan urutan bacanya:

1. `01_DESIGN_SYSTEM.md` — identitas visual, warna, font, spacing, typography, motion.
2. `02_UI_COMPONENT_LIBRARY.md` — komponen dasar, layout, dan komponen finansial.
3. `03_PAGE_LAYOUT_SPECIFICATION.md` — struktur seluruh halaman.
4. `04_INTERACTION_AND_MICROINTERACTION.md` — perilaku tombol, form, feedback, dan animasi.
5. `05_RESPONSIVE_LAYOUT_SPECIFICATION.md` — aturan desktop, tablet, dan mobile.
6. `06_UI_STATE_SPECIFICATION.md` — loading, empty, error, success, dan state form.
7. `07_ICONOGRAPHY_AND_ILLUSTRATION.md` — ikon, ilustrasi, dan pengelolaan aset.

## Urutan implementasi
1. Kunci token design system.
2. Bangun komponen dasar.
3. Bangun application shell dan navigasi.
4. Implementasikan halaman berdasarkan page layout.
5. Tambahkan interaksi dan feedback.
6. Pastikan responsive behavior.
7. Lengkapi semua UI states.
8. Audit ikon, ilustrasi, dan accessibility.

## Keputusan baseline
- Font: Plus Jakarta Sans.
- Gaya: modern, fresh, energetic, ramah, profesional.
- Palet awal: hijau primary, biru, amber, orange, neutral; hindari pink dan ungu.
- Theme awal: Light Mode; siapkan token agar Dark Mode dapat ditambahkan.
- Target: desktop, tablet, dan mobile.
- Komponen UI tidak boleh menjadi tempat penyimpanan aturan bisnis atau otorisasi.

## Catatan
Warna, ukuran, dan breakpoint dalam dokumen ini merupakan baseline rekomendasi untuk direview melalui prototype. Setelah disetujui, jadikan design tokens sebagai satu-satunya sumber nilai visual aplikasi.
