# FinTrack — UI/UX Design Guidelines

**Dokumen:** UI/UX Design Guidelines  
**Produk:** FinTrack — Personal Finance Tracker  
**Versi:** 1.0  
**Status:** Design reference untuk implementasi frontend  
**Bahasa antarmuka:** Bahasa Indonesia sebagai default; struktur harus siap mendukung bahasa Inggris.

---

## 1. Tujuan Dokumen

Dokumen ini menjadi acuan desain dan implementasi antarmuka FinTrack agar seluruh halaman memiliki pengalaman yang konsisten, mudah dipahami, responsif, dan nyaman digunakan.

Panduan ini mencakup:

- Identitas visual dan prinsip desain.
- Warna, tipografi, ikon, ilustrasi, dan asset.
- Grid, spacing, layout, dan responsive behavior.
- Komponen UI dan perilakunya.
- Pola interaksi dan feedback.
- Panduan aksesibilitas.
- Standar implementasi dan acceptance checklist.

Dokumen ini melengkapi `FINTRACK_FEATURES.md` dan `FINTRACK_ASSET_NAMING_GUIDELINE.md`. Jika detail perilaku fitur berbeda, spesifikasi fitur menjadi acuan perilaku produk; dokumen ini menjadi acuan presentasi dan interaksi UI.

## 2. Product Design Direction

### 2.1 Brand personality

FinTrack adalah aplikasi pengelolaan keuangan pribadi yang terasa:

- **Cheerful:** cerah dan menyenangkan, tanpa terlihat kekanak-kanakan.
- **Friendly:** bahasa dan interaksi terasa ramah.
- **Clear:** informasi keuangan mudah dipindai.
- **Trustworthy:** angka, status, dan tindakan penting ditampilkan dengan jelas.
- **Motivating:** mendorong kebiasaan finansial yang sehat tanpa menghakimi pengguna.

### 2.2 Visual direction

Gunakan arah visual **Fresh, Cheerful & Modern Fintech**:

- Layout dashboard modern dan rapi.
- Permukaan kartu putih dengan sudut membulat.
- Latar belakang netral yang lembut.
- Hijau sebagai identitas utama.
- Biru langit, kuning, dan oranye sebagai aksen.
- Ilustrasi 3D cute modern sebagai elemen pendukung, bukan pengganti informasi.
- Animasi ringan dan fungsional.

Hindari tampilan yang terlalu ramai, terlalu banyak gradient, dekorasi berlebihan, dan penggunaan warna aksen pada semua elemen sekaligus.

### 2.3 Prinsip desain

1. **Clarity over decoration:** informasi saldo dan transaksi harus lebih menonjol daripada ilustrasi.
2. **Consistency:** komponen dengan fungsi sama harus terlihat dan berperilaku sama.
3. **Progressive disclosure:** tampilkan informasi utama terlebih dahulu; detail tambahan dapat dibuka saat dibutuhkan.
4. **Feedback:** setiap tindakan pengguna harus memiliki respons yang jelas.
5. **Responsive by default:** semua halaman harus nyaman di desktop, tablet, dan ponsel.
6. **Accessible:** jangan menggunakan warna sebagai satu-satunya penanda status.

## 3. Design Tokens

Gunakan design token terpusat. Hindari menulis kode warna dan ukuran secara acak pada setiap komponen.

### 3.1 Color palette

| Token | Hex | Penggunaan |
|---|---|---|
| `brand-700` | `#15803D` | Hover/active primary, elemen brand gelap |
| `brand-600` | `#16A34A` | Tombol utama, link utama, identitas FinTrack |
| `brand-500` | `#22C55E` | Aksen hijau dan progress |
| `mint-400` | `#34D399` | Aksen mint, dekorasi |
| `sky-400` | `#38BDF8` | Informasi sekunder, wallet, grafik |
| `yellow-400` | `#FACC15` | Highlight, target, perhatian ringan |
| `orange-400` | `#FB923C` | Pengeluaran dan aksen hangat |
| `background` | `#F7FAF8` | Latar utama aplikasi |
| `surface` | `#FFFFFF` | Kartu, modal, panel |
| `text-primary` | `#17211B` | Teks utama |
| `text-secondary` | `#64748B` | Teks sekunder |
| `border` | `#E8EEEA` | Border dan divider |
| `success` | `#15803D` | Berhasil/aman |
| `warning` | `#D97706` | Peringatan |
| `danger` | `#DC2626` | Error, hapus, tindakan berisiko |
| `info` | `#0284C7` | Informasi |

**Pembatasan brand:** jangan menggunakan pink, ungu, atau magenta sebagai warna utama maupun aksen sistem. Warna status semantik tetap harus mudah dibedakan dan memiliki kontras memadai.

#### Aturan penggunaan warna

- Hijau menandai aksi utama, identitas brand, pemasukan, dan progress positif.
- Oranye dapat digunakan untuk pengeluaran atau perhatian yang tidak kritis.
- Biru untuk informasi, wallet, atau data pendukung.
- Kuning untuk target, highlight, atau peringatan ringan.
- Merah hanya untuk error, penghapusan, atau kondisi berisiko.
- Jangan memberi warna hijau pada seluruh angka positif dan merah pada seluruh angka negatif tanpa label; sertakan tanda `+`/`−` dan keterangan.
- Pastikan teks di atas latar berwarna memiliki kontras yang cukup.

### 3.2 Typography

**Font utama:** Plus Jakarta Sans.  
Fallback: `Inter`, `system-ui`, sans-serif.

| Token | Ukuran | Weight | Penggunaan |
|---|---:|---:|---|
| `display` | 32 px | 800 | Judul halaman khusus/hero |
| `h1` | 28 px | 800 | Judul halaman desktop |
| `h2` | 22 px | 700 | Judul bagian utama |
| `h3` | 18 px | 700 | Judul kartu/bagian |
| `body` | 14 px | 400 | Teks standar |
| `body-strong` | 14 px | 600 | Label dan penekanan |
| `small` | 12 px | 400 | Metadata dan bantuan |
| `caption` | 11 px | 500 | Label kecil |

Aturan:

- Gunakan maksimal 3–4 tingkat ukuran teks yang terlihat dalam satu area.
- Hindari teks abu-abu yang terlalu pucat.
- Angka saldo dan total keuangan menggunakan weight 700–800.
- Gunakan angka tabular (`font-variant-numeric: tabular-nums`) untuk nominal dan angka yang dibandingkan.
- Jangan menggunakan uppercase untuk paragraf; uppercase hanya untuk label kecil bila diperlukan.

### 3.3 Spacing scale

Gunakan kelipatan 4 px:

| Token | Nilai |
|---|---:|
| `space-1` | 4 px |
| `space-2` | 8 px |
| `space-3` | 12 px |
| `space-4` | 16 px |
| `space-5` | 20 px |
| `space-6` | 24 px |
| `space-8` | 32 px |
| `space-10` | 40 px |
| `space-12` | 48 px |

Panduan:

- Jarak antar elemen dalam grup: 8–12 px.
- Padding kartu: 20–24 px.
- Jarak antar kartu: 16–24 px.
- Padding konten halaman desktop: 24–32 px.
- Padding konten mobile: 16 px.

### 3.4 Radius, border, dan shadow

| Token | Nilai | Penggunaan |
|---|---|---|
| `radius-sm` | 8 px | Badge, input kecil |
| `radius-md` | 12 px | Button, input, menu |
| `radius-lg` | 16 px | Kartu standar |
| `radius-xl` | 20 px | Kartu dashboard |
| `radius-2xl` | 24 px | Modal/hero card |
| `radius-full` | 999 px | Avatar, pill |

- Border standar: 1 px solid `#E8EEEA`.
- Shadow harus lembut dan tidak dominan.
- Jangan menggabungkan border tebal dan shadow kuat pada satu komponen.

## 4. Layout dan Grid

### 4.1 Desktop application shell

Layout desktop terdiri dari:

1. **Sidebar:** navigasi utama di sisi kiri.
2. **Topbar:** judul halaman, pencarian, notifikasi, dan profil.
3. **Main content:** konten halaman.
4. **Overlay layer:** modal, drawer, popover, dan toast.

Rekomendasi dimensi:

- Sidebar: 240–256 px.
- Topbar: 68–76 px.
- Main content max-width: 1440 px.
- Main content padding: 24–32 px.
- Dashboard grid: 12 kolom atau CSS grid yang setara.

Sidebar:

- Logo dan nama FinTrack di bagian atas.
- Item navigasi memiliki ikon dan label.
- Halaman aktif memakai latar hijau transparan/kontras yang jelas.
- Area bantuan atau motivasi boleh ditempatkan di bagian bawah.
- Navigasi tidak boleh bergantung pada ikon saja di desktop.

Topbar:

- Breadcrumb atau nama halaman.
- Search jika relevan untuk halaman.
- Notification button.
- Avatar dan menu profil.
- Jangan memenuhi topbar dengan terlalu banyak kontrol.

### 4.2 Tablet

- Sidebar dapat menjadi compact rail atau drawer.
- Konten menggunakan padding 20–24 px.
- Kartu statistik dapat menjadi 2 kolom.
- Grafik dan tabel menyesuaikan lebar; tabel boleh memiliki horizontal scroll yang jelas.

### 4.3 Mobile

- Sidebar desktop diganti bottom navigation atau drawer.
- Gunakan bottom navigation untuk 4–5 tujuan utama; sisanya masuk ke menu "Lainnya".
- Konten menggunakan padding 16 px.
- Kartu statistik 2 kolom jika angka masih terbaca; menjadi 1 kolom pada layar sangat sempit.
- Form menggunakan lebar penuh.
- Modal besar berubah menjadi bottom sheet atau full-screen dialog.
- Tabel kompleks diubah menjadi list/card transaksi, bukan sekadar dipaksa mengecil.
- Tombol aksi utama harus mudah dijangkau dan memiliki target sentuh minimal 44 × 44 px.

### 4.4 Breakpoint referensi

| Breakpoint | Lebar | Perilaku |
|---|---:|---|
| Mobile | `< 640 px` | Single column, bottom nav/drawer |
| Tablet | `640–1023 px` | Compact sidebar/drawer, grid 2 kolom |
| Desktop | `≥ 1024 px` | Sidebar penuh, multi-column dashboard |
| Wide desktop | `≥ 1440 px` | Konten dibatasi max-width |

Breakpoint dapat disesuaikan dengan kebutuhan komponen, bukan hanya ukuran perangkat.

## 5. Navigation & Information Architecture

Navigasi utama yang direkomendasikan:

1. Dashboard
2. Transactions
3. Wallets
4. Budgets
5. Savings Goals
6. Reports
7. Settings

Tambahan:

- Notifications dapat diakses melalui ikon lonceng di topbar.
- Profile dapat diakses melalui avatar.
- Categories dan Recurring Transactions dapat berada di area Transactions atau menu tambahan sesuai struktur produk final.

Aturan navigasi:

- Tampilkan state aktif.
- Gunakan label yang konsisten.
- Jangan mengubah urutan navigasi antar halaman.
- Sediakan breadcrumb untuk halaman bertingkat bila diperlukan.
- Navigasi keyboard harus berfungsi.

## 6. Komponen UI

### 6.1 Buttons

Jenis:

| Variant | Tampilan | Penggunaan |
|---|---|---|
| Primary | Hijau solid, teks putih | Aksi utama |
| Secondary | Putih, border netral | Aksi alternatif |
| Tertiary/Ghost | Tanpa latar dominan | Aksi ringan |
| Danger | Merah | Hapus atau aksi berisiko |
| Icon button | Ikon dalam area klik | Aksi ringkas |

States wajib:

- Default
- Hover
- Focus-visible
- Active
- Disabled
- Loading

Aturan:

- Satu area umumnya memiliki satu tombol primary.
- Label tombol memakai kata kerja yang jelas: "Tambah transaksi", "Simpan", "Batalkan".
- Jangan hanya menggunakan ikon untuk aksi yang berpotensi membingungkan.
- Saat loading, cegah submit berulang dan tampilkan indikator.

### 6.2 Cards

Kartu digunakan untuk:

- Ringkasan saldo.
- Income dan expenses.
- Grafik.
- Budget progress.
- Savings goals.
- Wallet.
- Recent transactions.

Aturan:

- Gunakan surface putih dan border lembut.
- Padding standar 20–24 px.
- Judul kartu harus jelas.
- Hindari terlalu banyak warna latar yang bersaing.
- Jangan menjadikan seluruh kartu clickable jika hanya satu bagian yang merupakan aksi.

### 6.3 Inputs & Forms

Field standar:

- Label selalu terlihat.
- Placeholder hanya contoh, bukan pengganti label.
- Helper text untuk format atau aturan input.
- Error message dekat dengan field terkait.
- Required field diberi penanda yang jelas.
- Format nominal menggunakan pemisah ribuan sesuai locale.
- Input nominal harus tetap menyimpan nilai numerik yang valid.

Form transaksi minimal memuat:

- Tipe: pemasukan atau pengeluaran (transfer mengikuti alur tersendiri).
- Deskripsi.
- Nominal.
- Kategori.
- Wallet.
- Tanggal.
- Catatan opsional bila tersedia.

Perilaku:

- Validasi saat submit dan, bila bermanfaat, setelah field disentuh.
- Pertahankan nilai yang sudah diisi jika validasi gagal.
- Tampilkan ringkasan kesalahan yang dapat dipahami.
- Cegah nominal nol atau negatif jika aturan field mengharuskan nominal positif; tipe transaksi menentukan arah arus uang.

### 6.4 Tables & transaction lists

Desktop:

- Kolom deskripsi, kategori, wallet, tanggal, dan nominal.
- Header kolom jelas.
- Nominal rata kanan.
- Sorting dan pagination jika jumlah data besar.
- Hover state halus.
- Aksi baris tidak mengganggu pembacaan.

Mobile:

- Gunakan transaction list/card.
- Tampilkan deskripsi, tanggal/kategori, wallet, dan nominal.
- Detail tambahan dibuka melalui halaman detail atau bottom sheet.

### 6.5 Badges & status

- Gunakan badge untuk status atau kategori singkat.
- Hindari terlalu banyak badge dalam satu kartu.
- Status harus memiliki teks, bukan warna saja.
- Jangan memakai warna status yang sama untuk arti berbeda.

### 6.6 Charts

- Grafik harus memiliki judul, periode, label sumbu, dan tooltip.
- Sertakan legenda untuk lebih dari satu seri.
- Warna seri harus konsisten antar halaman.
- Jangan hanya mengandalkan warna untuk membedakan seri; sertakan nama/label.
- Sediakan ringkasan angka atau tabel pendamping jika data penting tidak dapat dipahami dari grafik saja.
- Pastikan chart tetap terbaca pada mobile.
- Format nominal pada tooltip mengikuti format Rupiah.

### 6.7 Modals, drawers & confirmations

Gunakan modal untuk tugas singkat dan terfokus, seperti tambah transaksi.

Gunakan drawer/bottom sheet untuk detail atau form yang lebih panjang pada mobile.

Konfirmasi diperlukan untuk tindakan yang sulit dibatalkan, misalnya menghapus wallet atau transaksi.

Konfirmasi harus menjelaskan objek dan konsekuensi tindakan. Jangan meminta konfirmasi untuk setiap aksi ringan.

### 6.8 Toast & inline feedback

- Success: tindakan berhasil.
- Error: tindakan gagal dan apa yang bisa dilakukan.
- Warning: ada kondisi yang perlu diperhatikan.
- Info: informasi tambahan.

Toast tidak boleh menjadi satu-satunya tempat menampilkan error penting yang harus diperbaiki pengguna.

## 7. Page-level UI Guidelines

### 7.1 Authentication

Halaman:

- Login
- Register
- Forgot password
- Reset password

Panduan:

- Layout sederhana dengan ilustrasi welcome sebagai pendukung.
- Form menjadi fokus utama.
- Tampilkan password visibility toggle.
- Tampilkan error autentikasi dengan bahasa yang aman dan jelas.
- Jangan menampilkan data sensitif dalam ilustrasi atau pesan error.
- Sediakan loading state dan disabled state pada submit.

### 7.2 Dashboard

Urutan informasi yang direkomendasikan:

1. Sapaan dan periode aktif.
2. Ringkasan saldo.
3. Ringkasan pemasukan dan pengeluaran.
4. Cash flow overview.
5. Spending by category.
6. Recent transactions.
7. Budget overview dan savings goals.

Panduan:

- Angka utama harus mudah ditemukan.
- Filter periode harus terlihat dan memengaruhi seluruh widget yang relevan.
- Setiap grafik harus menunjukkan periode data.
- Ilustrasi hanya menjadi aksen kecil.
- Jangan menampilkan angka contoh seolah-olah data akun sungguhan.

### 7.3 Transactions

- Sediakan tombol tambah transaksi yang jelas.
- Sediakan search, filter tipe, kategori, wallet, dan rentang tanggal sesuai kebutuhan.
- Tampilkan state loading, empty, error, dan populated.
- Detail transaksi harus dapat dibuka.
- Edit dan delete harus mudah ditemukan namun tidak mendominasi baris.
- Transfer harus ditandai berbeda dari income/expense.

### 7.4 Wallets

- Setiap wallet ditampilkan sebagai kartu ringkas.
- Tampilkan nama, jenis wallet, dan saldo.
- Warna kartu boleh bervariasi dalam palet brand.
- Transfer antar-wallet harus memiliki sumber dan tujuan yang jelas.
- Aksi hapus wallet harus mempertimbangkan transaksi terkait sesuai aturan produk.

### 7.5 Categories

- Gunakan ikon konsisten dan mudah dikenali.
- Bedakan kategori income dan expense.
- Tampilkan nama kategori secara eksplisit.
- Hindari mengandalkan warna saja untuk mengenali kategori.

### 7.6 Budgets

- Tampilkan periode anggaran.
- Tampilkan jumlah terpakai, limit, dan sisa.
- Progress bar harus disertai angka.
- Gunakan peringatan yang proporsional ketika anggaran mendekati atau melewati batas.
- Jangan menggunakan animasi yang membuat status anggaran sulit dibaca.

### 7.7 Savings Goals

- Tampilkan nama tujuan, target, dana terkumpul, sisa, dan tenggat jika ada.
- Progress bar disertai persentase dan nilai.
- Ilustrasi piggy bank dapat digunakan sebagai aksen.
- Berikan tindakan untuk menambah kontribusi dengan alur yang jelas.

### 7.8 Reports

- Sediakan filter periode.
- Tampilkan ringkasan income, expense, dan net cash flow.
- Tampilkan visualisasi tren dan kategori.
- Export action harus jelas.
- Bedakan data kosong dengan nilai nol.

### 7.9 Settings & Profile

- Kelompokkan pengaturan berdasarkan topik.
- Gunakan form sederhana.
- Berikan feedback saat perubahan tersimpan.
- Aksi keamanan atau penghapusan akun harus diberi penjelasan dan konfirmasi yang memadai.

## 8. Asset & Illustration Guidelines

Gunakan `FINTRACK_ASSET_NAMING_GUIDELINE.md` sebagai sumber nama file dan struktur folder.

Prinsip penggunaan:

- Gunakan ilustrasi 3D cute modern dengan karakter visual konsisten.
- Warna ilustrasi mengikuti hijau, mint, biru langit, kuning, dan oranye.
- Hindari pink, ungu, dan magenta.
- Gunakan ilustrasi besar pada onboarding dan empty state.
- Gunakan ilustrasi kecil pada kartu dashboard hanya jika membantu konteks.
- Jangan menggunakan gambar dekoratif untuk menggantikan ikon kontrol.
- Jangan memasukkan teks penting ke dalam gambar; teks harus berupa elemen HTML agar responsif dan dapat diakses.
- Gunakan `alt` deskriptif untuk gambar informatif; gunakan `alt=""` untuk dekorasi murni.
- Optimalkan ukuran file dan gunakan format WebP/PNG sesuai kebutuhan transparansi.

Path asset mengikuti struktur:

```text
public/assets/
├── branding/
├── characters/
├── onboarding/
├── dashboard/
├── illustrations/
└── empty-states/
```

## 9. Iconography

- Gunakan satu keluarga ikon secara konsisten, direkomendasikan Lucide.
- Gunakan ukuran 16 px untuk inline, 18–20 px untuk navigasi, dan 20–24 px untuk kontrol utama.
- Stroke dan ukuran ikon dalam satu kelompok harus seragam.
- Ikon harus memiliki label atau accessible name bila tidak disertai teks.
- Jangan mencampur ikon outline, filled, emoji, dan ilustrasi 3D sebagai ikon kontrol dalam satu navigasi.

Emoji boleh digunakan secara terbatas pada sapaan atau dekorasi, bukan sebagai pengganti ikon inti aplikasi.

## 10. Interaction & Motion

Animasi harus membantu pengguna memahami perubahan, bukan sekadar dekorasi.

Rekomendasi:

- Hover/focus transition: 120–180 ms.
- Modal/drawer transition: 180–240 ms.
- Progress animation: 300–500 ms.
- Gunakan easing yang halus.
- Hindari parallax, gerakan terus-menerus, dan animasi berlebihan pada angka keuangan.
- Hormati `prefers-reduced-motion`.
- Jangan menunda akses ke fungsi utama demi animasi.

Feedback yang wajib:

- Tombol memberikan respons ketika diklik.
- Form menampilkan status loading dan hasil submit.
- Data yang sedang dimuat memiliki skeleton atau loading indicator.
- Empty state menjelaskan kondisi dan langkah selanjutnya.
- Error state menjelaskan masalah dan opsi pemulihan.
- Tindakan destructive memiliki konfirmasi yang sesuai.

## 11. Data Display & Financial Formatting

- Default currency produk: Rupiah (IDR), mengikuti spesifikasi produk.
- Tampilkan format nominal konsisten, misalnya `Rp 1.250.000`.
- Gunakan tanda `+` untuk pemasukan dan `−` untuk pengeluaran pada daftar transaksi.
- Tampilkan tanggal dengan format yang konsisten, misalnya `15 Des 2026`.
- Tampilkan timezone secara konsisten pada input tanggal/waktu jika fitur memerlukannya.
- Jangan membulatkan nominal transaksi yang membutuhkan presisi.
- Nilai kosong, belum tersedia, dan nol harus dibedakan.
- Jangan menampilkan saldo hasil kalkulasi sementara sebagai data tersimpan tanpa penanda.

## 12. Accessibility

Targetkan praktik aksesibilitas WCAG 2.2 level AA sejauh memungkinkan.

Checklist:

- Kontras teks dan latar memadai.
- Semua fungsi dapat diakses menggunakan keyboard.
- Focus indicator terlihat.
- Label form terhubung dengan input.
- Tombol ikon memiliki accessible name.
- Gambar informatif memiliki alt text.
- Error tidak hanya dibedakan dengan warna.
- Struktur heading berurutan.
- Dialog mengelola fokus dengan benar dan mengembalikannya setelah ditutup.
- Area sentuh idealnya minimal 44 × 44 px.
- Konten tetap dapat digunakan saat zoom browser.
- Hormati pengaturan reduced motion.

## 13. Responsive & Browser Quality

- Hindari horizontal overflow pada viewport umum.
- Uji layout minimal pada lebar 360 px, 390 px, 768 px, 1024 px, dan 1440 px.
- Tabel dapat scroll horizontal atau berubah menjadi card list.
- Modal tidak boleh terpotong layar.
- Navigasi mobile tidak menutupi aksi penting.
- Uji Chrome, Edge, Firefox, dan Safari versi modern bila tersedia.
- Pastikan font, gambar, dan chart tidak menyebabkan layout shift yang mengganggu.

## 14. UI States yang Wajib Dirancang

Setiap halaman data setidaknya memiliki:

| State | Perilaku |
|---|---|
| Loading | Skeleton atau indikator proses |
| Success/Populated | Data ditampilkan |
| Empty | Ilustrasi/pesan dan CTA yang relevan |
| Error | Pesan jelas dan tindakan pemulihan |
| Disabled | Alasan atau kondisi disabled jelas |
| Partial | Sebagian data tersedia atau widget gagal dimuat |
| Offline (jika didukung) | Status koneksi dan perilaku yang sesuai |

Contoh empty state transaksi:

- Judul: "Belum ada transaksi"
- Deskripsi: "Catat pemasukan atau pengeluaran pertamamu untuk mulai melihat kondisi keuangan."
- CTA: "Tambah transaksi"
- Ilustrasi: `empty-transactions`

Jangan menggunakan empty state yang sama untuk error server dan data yang memang belum tersedia.

## 15. Frontend Implementation Guidance

### 15.1 Component principles

- Bangun komponen reusable.
- Pisahkan layout, feature components, dan shared UI.
- Gunakan design token untuk warna, radius, spacing, dan typography.
- Hindari duplikasi komponen dengan fungsi yang sama.
- Komponen harus memiliki props dan state yang jelas.
- Jangan mencampur perhitungan bisnis ke dalam komponen presentasi.

Contoh struktur:

```text
apps/web/
├── app/
│   ├── (auth)/
│   └── (dashboard)/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── dashboard/
│   ├── transactions/
│   ├── wallets/
│   ├── budgets/
│   └── reports/
├── features/
├── hooks/
├── lib/
├── styles/
└── types/
```

### 15.2 Suggested CSS variables

```css
:root {
  --color-brand-600: #16A34A;
  --color-brand-700: #15803D;
  --color-mint-400: #34D399;
  --color-sky-400: #38BDF8;
  --color-yellow-400: #FACC15;
  --color-orange-400: #FB923C;

  --color-background: #F7FAF8;
  --color-surface: #FFFFFF;
  --color-text-primary: #17211B;
  --color-text-secondary: #64748B;
  --color-border: #E8EEEA;

  --radius-card: 20px;
  --radius-control: 12px;

  --shadow-card: 0 8px 30px rgba(15, 23, 42, 0.045);
}
```

### 15.3 Implementation rules

- Gunakan `next/image` untuk gambar lokal yang sesuai.
- Simpan asset di `public/assets/` dan gunakan path absolut dari root, misalnya `/assets/branding/fintrack-brand-mascot.png`.
- Jangan hardcode data contoh sebagai data produksi.
- Pisahkan loading, error, dan empty state.
- Pastikan seluruh tombol dan kontrol memiliki fungsi nyata.
- Gunakan semantic HTML.
- Hindari penggunaan `div` sebagai tombol.
- Jangan menyimpan token autentikasi sensitif di tempat penyimpanan yang tidak aman; ikuti rancangan keamanan aplikasi.

## 16. Design QA Checklist

### Visual consistency

- [ ] Palet warna mengikuti token FinTrack.
- [ ] Tidak ada pink, ungu, atau magenta pada visual utama.
- [ ] Typography dan hierarchy konsisten.
- [ ] Spacing dan radius konsisten.
- [ ] Ilustrasi mengikuti gaya visual yang sama.
- [ ] Ikon menggunakan satu keluarga yang konsisten.

### Layout

- [ ] Sidebar dan topbar konsisten pada halaman dashboard.
- [ ] Konten memiliki max-width yang sesuai.
- [ ] Grid tidak pecah pada tablet dan mobile.
- [ ] Tidak ada horizontal overflow yang tidak disengaja.
- [ ] Modal dan dropdown tidak terpotong viewport.

### Interaction

- [ ] Semua tombol bekerja.
- [ ] Hover, focus, active, disabled, dan loading tersedia.
- [ ] Form memiliki validasi dan pesan error.
- [ ] Dialog destructive memiliki konfirmasi.
- [ ] Search dan filter memberi hasil yang sesuai.
- [ ] Loading, empty, error, dan populated state tersedia.

### Accessibility

- [ ] Navigasi keyboard berfungsi.
- [ ] Focus indicator terlihat.
- [ ] Kontras teks memadai.
- [ ] Form memiliki label.
- [ ] Ikon-only button memiliki accessible name.
- [ ] Gambar memiliki alt yang tepat.

### Product accuracy

- [ ] Format IDR konsisten.
- [ ] Tanda pemasukan dan pengeluaran jelas.
- [ ] Transfer tidak disajikan sebagai income/expense.
- [ ] Periode grafik dan ringkasan jelas.
- [ ] Data contoh diberi penanda dan tidak dianggap sebagai data akun nyata.

## 17. Definition of Done — UI/UX

Sebuah halaman dinyatakan siap ketika:

1. Mengikuti design tokens dan layout guideline.
2. Memiliki tampilan desktop, tablet, dan mobile.
3. Seluruh kontrol yang ditampilkan memiliki fungsi.
4. Loading, empty, error, dan success state telah dipertimbangkan.
5. Validasi form dan feedback dapat dipahami.
6. Tidak ada masalah aksesibilitas dasar yang diketahui.
7. Asset menggunakan nama dan path sesuai guideline.
8. Tidak ada data dummy yang tersamar sebagai data nyata.
9. Telah melewati design QA checklist.
10. Telah ditinjau terhadap `FINTRACK_FEATURES.md` untuk memastikan alur dan fitur tidak menyimpang.

---

## 18. Referensi Dokumen Terkait

- `FINTRACK_FEATURES.md` — cakupan dan perilaku fitur produk.
- `FINTRACK_ASSET_NAMING_GUIDELINE.md` — nama, folder, dan penggunaan asset visual.
- `USER_FLOW.md` — alur pengguna (dokumen lanjutan).
- `DATABASE_DESIGN.md` — struktur data (dokumen lanjutan).
- `API_DOCUMENTATION.md` — kontrak komunikasi frontend/backend (dokumen lanjutan).

**Catatan:** ukuran, breakpoint, dan token dalam dokumen ini adalah baseline desain yang dapat disesuaikan saat implementasi. Perubahan harus diterapkan konsisten pada seluruh aplikasi dan didokumentasikan.
