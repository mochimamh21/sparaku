# FinTrack — Design System

## 1. Tujuan
Dokumen ini menjadi sumber acuan visual utama untuk seluruh halaman FinTrack. Developer dan designer wajib menggunakan token dan aturan yang sama agar tampilan konsisten.

## 2. Arah visual
- Karakter: modern, fresh, energetic, ramah, dan profesional.
- Kesan: aplikasi keuangan personal yang mudah dipahami, tidak kaku, dan tidak terlalu ramai.
- Hindari warna pink dan ungu.
- Gunakan ruang kosong yang cukup dan hierarki informasi yang jelas.
- Prioritaskan keterbacaan angka dan data finansial.

## 3. Font
Font utama: **Plus Jakarta Sans**.
- Heading utama: 700.
- Heading sekunder: 600–700.
- Body: 400.
- Label: 500–600.
- Angka saldo dan ringkasan: 600–700.
Gunakan satu keluarga font secara konsisten. Fallback: `Arial, sans-serif`.

Contoh Next.js:
```tsx
import { Plus_Jakarta_Sans } from "next/font/google";

export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta-sans",
});
```

## 4. Palet warna awal
Palet berikut adalah baseline awal dan harus disimpan sebagai design tokens. Nilai dapat disesuaikan setelah review visual, tetapi makna semantiknya harus konsisten.

| Token | Hex | Penggunaan |
|---|---|---|
| `primary` | `#16A36A` | Aksi utama, elemen brand |
| `primary-hover` | `#128456` | Hover/active primary |
| `blue` | `#2563EB` | Informasi dan data sekunder |
| `amber` | `#F59E0B` | Peringatan |
| `orange` | `#F97316` | Aksen |
| `danger` | `#DC2626` | Error dan tindakan destruktif |
| `background` | `#F8FAFC` | Background halaman |
| `surface` | `#FFFFFF` | Card dan panel |
| `text-primary` | `#1E293B` | Teks utama |
| `text-secondary` | `#64748B` | Teks sekunder |
| `border` | `#E2E8F0` | Garis dan pemisah |

### Makna finansial
- Income: hijau dan label “Pemasukan”.
- Expense: merah dan label “Pengeluaran”.
- Transfer: biru dan label “Transfer”.
- Warning budget: amber/orange.
- Over budget: merah.
Jangan menyampaikan status hanya melalui warna; sertakan label atau ikon.

## 5. Typography scale
| Nama | Ukuran desktop | Weight | Kegunaan |
|---|---:|---:|---|
| Display | 32–36 px | 700 | Angka utama dashboard |
| H1 | 28–32 px | 700 | Judul halaman |
| H2 | 22–24 px | 700 | Judul bagian |
| H3 | 18–20 px | 600 | Judul card |
| Body | 14–16 px | 400 | Isi |
| Small | 12–13 px | 400–500 | Metadata |
| Label | 12–14 px | 600 | Label input |

Pada mobile, ukuran heading dapat diturunkan satu tingkat bila ruang terbatas.

## 6. Spacing, radius, dan elevation
Gunakan skala spacing kelipatan 4 px:
- 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px.
- Radius input/button: 8–12 px.
- Radius card: 12–16 px.
- Radius modal: 16 px.
- Border default: 1 px.
- Shadow ringan; hindari bayangan terlalu tebal.

## 7. Layout grid
- Konten desktop maksimal sekitar 1440 px.
- Sidebar desktop sekitar 240–260 px.
- Topbar sekitar 64–72 px.
- Konten memakai grid responsif.
- Jarak antarseksi 24–32 px.
- Jangan membuat seluruh card terlalu padat.

## 8. Iconography
Gunakan satu gaya ikon yang konsisten, disarankan outline icons (misalnya Lucide).
- Ukuran umum: 16, 20, atau 24 px.
- Ikon dekoratif tidak boleh menggantikan label aksi penting.
- Hindari mencampur ikon outline dan filled secara acak.

## 9. Motion
- Transisi UI singkat dan halus, umumnya 150–250 ms.
- Hindari animasi berulang yang mengganggu.
- Hormati `prefers-reduced-motion`.
- Animasi tidak boleh menunda penyelesaian tindakan finansial.

## 10. Theme
MVP menggunakan Light Mode sebagai baseline. Struktur token harus memungkinkan Dark Mode di tahap berikutnya tanpa mengubah komponen satu per satu.

## 11. Aturan implementasi
- Simpan token pada CSS variables atau konfigurasi theme terpusat.
- Jangan hardcode warna yang sama berulang kali pada banyak komponen.
- Gunakan token semantik, bukan nama warna mentah di seluruh aplikasi.
- Semua perubahan token harus direview pada halaman dashboard, form, tabel, dan chart.
