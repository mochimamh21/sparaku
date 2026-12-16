# FinTrack — UI Component Library

## 1. Tujuan
Menentukan komponen reusable, fungsi, props konseptual, dan perilaku standar UI FinTrack.

## 2. Aturan umum komponen
- Komponen dasar tidak mengandung aturan bisnis finansial.
- Props harus bertipe dan memiliki default yang masuk akal.
- Komponen interaktif mendukung keyboard dan focus state.
- Semua komponen memiliki state default, hover, focus, disabled, loading, dan error jika relevan.
- Gunakan design tokens dari `01_DESIGN_SYSTEM.md`.

## 3. Komponen dasar
| Komponen | Fungsi | Perilaku penting |
|---|---|---|
| Button | Aksi pengguna | Primary, secondary, outline, ghost, danger |
| Input | Input teks | Label, helper, error |
| MoneyInput | Input nominal | Format IDR, validasi angka |
| Select | Pilihan data | Search bila opsi panjang |
| DatePicker | Pilih tanggal | Validasi rentang |
| Checkbox | Pilihan boolean | Label terhubung |
| RadioGroup | Pilihan tunggal | Navigasi keyboard |
| Switch | Toggle preferensi | Status jelas |
| Badge | Status singkat | Tidak hanya mengandalkan warna |
| Tooltip | Bantuan kontekstual | Bisa diakses keyboard |
| Dialog | Konfirmasi/aksi | Focus trap dan close behavior |
| Toast | Feedback singkat | Success/error/info |
| Tabs | Navigasi konteks | Active state jelas |
| DropdownMenu | Aksi tambahan | Keyboard accessible |
| Skeleton | Placeholder loading | Bentuk mendekati konten |
| EmptyState | Belum ada data | Jelaskan aksi berikutnya |

## 4. Komponen layout
- `AppShell`: kerangka aplikasi setelah login.
- `Sidebar`: navigasi desktop.
- `MobileNavigation`: navigasi layar kecil.
- `Topbar`: profil dan aksi global.
- `PageHeader`: judul, deskripsi, primary action.
- `ContentContainer`: batas lebar dan padding halaman.
- `SectionHeader`: judul dan aksi bagian.

## 5. Komponen finansial
### `BalanceCard`
Menampilkan saldo wallet atau total saldo. Props konseptual: title, amount, currency, visibility toggle, trend (opsional). Jangan menerima saldo dari state yang tidak tepercaya.

### `StatCard`
Menampilkan satu metrik seperti pemasukan, pengeluaran, atau sisa budget. Memiliki label, nilai, ikon, dan keterangan periode.

### `TransactionTypeSelector`
Pilihan `INCOME`, `EXPENSE`, `TRANSFER`. Pemilihan tipe mengubah field form yang relevan.

### `TransactionListItem`
Menampilkan deskripsi, kategori, tanggal, wallet, tipe, dan nominal.

### `TransactionTable`
Desktop table dengan sort/filter/pagination. Mobile dapat berubah menjadi list/card.

### `WalletCard`
Menampilkan nama wallet, tipe, saldo, dan warna/ikon identitas.

### `BudgetProgress`
Menampilkan pemakaian budget, total batas, persentase, dan status teks.

### `MoneyDisplay`
Format angka konsisten dalam IDR. Dukung tampilan nominal negatif secara jelas.

### `ReportChart`
Wrapper chart dengan judul, filter periode, legend, tooltip, dan ringkasan aksesibel.

## 6. Komponen form
- `FormField`: label, control, helper text, error message.
- `MoneyField`: nominal dan prefix/suffix IDR.
- `WalletSelect`: hanya wallet milik pengguna.
- `CategorySelect`: kategori yang sesuai tipe transaksi.
- `TransactionDateField`: tanggal transaksi.
- `NotesField`: catatan opsional.

Form wajib memiliki submit loading state, validasi, error feedback, dan mencegah submit ganda.

## 7. Komponen feedback
- Loading: skeleton atau spinner sesuai konteks.
- Empty: ilustrasi/ikon sederhana, penjelasan, CTA.
- Error: pesan aman dan tombol coba lagi jika relevan.
- Success: toast atau inline confirmation.
- Destructive action: dialog konfirmasi.

## 8. Penamaan dan lokasi
Komponen global di `src/components/ui/` atau `src/components/layout/`. Komponen spesifik fitur di `src/features/<feature>/components/`. Hindari membuat komponen global untuk elemen yang hanya dipakai sekali dan sangat spesifik.

## 9. Definition of done komponen
- [ ] Props dan tipe jelas.
- [ ] Design token digunakan.
- [ ] Responsive.
- [ ] Keyboard accessible.
- [ ] State relevan tersedia.
- [ ] Tidak mengandung akses database langsung.
- [ ] Unit test untuk perilaku penting.
