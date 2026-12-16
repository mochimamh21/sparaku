# FinTrack — Asset Naming & Folder Structure

Dokumen ini menjadi panduan standar penamaan, pengelompokan, dan penggunaan asset visual pada proyek **FinTrack**.

## 1. Tujuan

- Menjaga nama file asset konsisten dan mudah dipahami.
- Memudahkan developer menemukan dan menggunakan gambar.
- Memisahkan asset berdasarkan fungsi dan halaman aplikasi.
- Mempermudah penambahan asset baru tanpa mengubah pola yang sudah ada.

## 2. Standar Penamaan File

Gunakan aturan berikut untuk semua asset:

1. Gunakan huruf kecil (`lowercase`).
2. Gunakan tanda hubung (`kebab-case`) sebagai pemisah kata.
3. Hindari spasi, karakter khusus, dan nomor urut.
4. Gunakan nama yang menjelaskan fungsi atau isi asset.
5. Pertahankan ekstensi file sesuai format aslinya, misalnya `.png`, `.webp`, atau `.jpg`.
6. Jangan mengubah ekstensi hanya dengan mengganti nama file. Konversi format harus dilakukan secara nyata.

Contoh:

| Hindari | Gunakan |
|---|---|
| `01. FinTrack Brand Mascot.png` | `fintrack-brand-mascot.png` |
| `Dashboard Background.png` | `dashboard-background.png` |
| `18 Notification Illustration.png` | `notification-illustration.png` |

## 3. Struktur Folder

Tempatkan asset di dalam folder `public/assets/` pada proyek Next.js.

```text
public/
└── assets/
    ├── branding/
    │   └── fintrack-brand-mascot.png
    ├── characters/
    │   ├── fintrack-main-character.png
    │   └── piggy-bank-mascot.png
    ├── onboarding/
    │   ├── welcome-illustration.png
    │   ├── smart-money-management.png
    │   └── financial-goals-onboarding.png
    ├── dashboard/
    │   ├── financial-growth.png
    │   ├── income-illustration.png
    │   ├── expense-illustration.png
    │   ├── dashboard-background.png
    │   └── floating-decorations.png
    ├── illustrations/
    │   ├── transactions-illustration.png
    │   ├── wallet-management.png
    │   ├── budget-management.png
    │   ├── savings-illustration.png
    │   ├── savings-goals-illustration.png
    │   ├── financial-reports.png
    │   └── notification-illustration.png
    └── empty-states/
        ├── empty-transactions.png
        └── empty-budgets.png
```

> Nama ekstensi `.png` pada struktur di atas adalah contoh. Jika file aktual berformat WebP, gunakan nama yang sama dengan ekstensi `.webp`.

## 4. Daftar Pemetaan Asset

Nama berikut dipetakan dari katalog asset yang telah dibuat.

| No. katalog | Nama pada katalog | Nama file standar | Folder |
|---:|---|---|---|
| 01 | FinTrack Brand Mascot | `fintrack-brand-mascot` | `branding/` |
| 02 | Main Character – FinTrack User | `fintrack-main-character` | `characters/` |
| 03 | Piggy Bank Mascot | `piggy-bank-mascot` | `characters/` |
| 04 | Welcome Illustration | `welcome-illustration` | `onboarding/` |
| 05 | Smart Money Management | `smart-money-management` | `onboarding/` |
| 06 | Financial Goals Onboarding | `financial-goals-onboarding` | `onboarding/` |
| 07 | Financial Growth | `financial-growth` | `dashboard/` |
| 08 | Income Illustration | `income-illustration` | `dashboard/` |
| 09 | Expense Illustration | `expense-illustration` | `dashboard/` |
| 10 | Savings Illustration | `savings-illustration` | `illustrations/` |
| 11 | Transactions | `transactions-illustration` | `illustrations/` |
| 12 | Wallet Management | `wallet-management` | `illustrations/` |
| 13 | Budget Management | `budget-management` | `illustrations/` |
| 14 | Savings Goals | `savings-goals-illustration` | `illustrations/` |
| 15 | Financial Reports | `financial-reports` | `illustrations/` |
| 16 | Empty Transactions | `empty-transactions` | `empty-states/` |
| 17 | Empty Budgets | `empty-budgets` | `empty-states/` |
| 18 | Notification Illustration | `notification-illustration` | `illustrations/` |
| — | Floating Decorations | `floating-decorations` | `dashboard/` |
| — | Dashboard Background | `dashboard-background` | `dashboard/` |

Ekstensi file harus mengikuti file aktual.

## 5. Perbedaan Asset yang Mirip

Beberapa asset memiliki tema yang berdekatan, tetapi tujuan penggunaannya berbeda.

| Asset | Fungsi |
|---|---|
| `savings-illustration` | Ilustrasi umum tentang aktivitas menabung. |
| `savings-goals-illustration` | Ilustrasi pencapaian target tabungan. |
| `piggy-bank-mascot` | Karakter maskot yang dapat digunakan berulang pada beberapa area UI. |
| `empty-transactions` | Ilustrasi ketika pengguna belum memiliki transaksi. |
| `transactions-illustration` | Ilustrasi pendukung untuk fitur atau halaman transaksi. |
| `financial-growth` | Ilustrasi ringkas untuk menonjolkan pertumbuhan atau saldo. |
| `financial-reports` | Ilustrasi untuk laporan dan analitik keuangan. |

Jangan mengganti satu asset dengan asset lain hanya karena temanya serupa. Pilih berdasarkan konteks UI.

## 6. Cara Menggunakan Asset di Next.js

File yang berada di dalam `public/` dapat dipanggil menggunakan path mulai dari `/`.

Contoh menggunakan `next/image`:

```tsx
import Image from "next/image";

export function FinTrackMascot() {
  return (
    <Image
      src="/assets/branding/fintrack-brand-mascot.png"
      alt="FinTrack mascot"
      width={120}
      height={120}
    />
  );
}
```

Contoh asset dashboard:

```tsx
import Image from "next/image";

export function FinancialGrowthIllustration() {
  return (
    <Image
      src="/assets/dashboard/financial-growth.png"
      alt="Financial growth"
      width={100}
      height={100}
    />
  );
}
```

Jika file aktual menggunakan WebP, sesuaikan path, misalnya:

```tsx
<Image
  src="/assets/dashboard/financial-growth.webp"
  alt="Financial growth"
  width={100}
  height={100}
/>
```

## 7. Panduan Ukuran dan Format

Ukuran berikut adalah rekomendasi awal, bukan syarat mutlak. Sesuaikan dengan dimensi asset yang dihasilkan dan kebutuhan tampilannya.

| Jenis asset | Ukuran rekomendasi | Format |
|---|---:|---|
| Brand mascot | 512 × 512 px | PNG transparan atau SVG hasil tracing |
| Character | 1024 × 1024 px | PNG/WebP |
| Main illustration | 1200 × 1200 px | WebP/PNG |
| Login atau onboarding hero | 1400 × 1000 px | WebP/PNG |
| Empty state | 800 × 800 px | WebP/PNG |
| Category icon | 512 × 512 px | PNG/WebP |
| Avatar | 512 × 512 px | WebP |
| Background | 1920 × 1080 px | WebP |
| Floating decorations | 1024 × 1024 px | PNG transparan/WebP |

### Optimasi

- Gunakan WebP untuk ilustrasi dan background jika transparansi atau kualitasnya tetap sesuai kebutuhan.
- Gunakan PNG jika membutuhkan transparansi dan hasil WebP belum sesuai.
- Kompres file sebelum dimasukkan ke produksi.
- Hindari mengunggah gambar beresolusi sangat besar jika tampilannya hanya kecil.
- Pastikan asset transparan benar-benar memiliki alpha channel jika desain membutuhkan background transparan.

## 8. Konsistensi Visual

Semua asset FinTrack sebaiknya mengikuti satu sistem visual:

- Gaya ilustrasi: cute, modern, 3D, dan playful.
- Suasana: cheerful, friendly, dan optimistic.
- Warna utama: green `#16A34A`.
- Warna pendukung: mint `#34D399`.
- Warna aksen: sky blue `#38BDF8`, yellow `#FACC15`, dan orange `#FB923C`.
- Hindari pink, ungu, magenta, dan warna neon.
- Pertahankan pencahayaan, material, perspektif, dan tingkat detail yang seragam.
- Jangan menambahkan tulisan atau logo buatan generator gambar ke asset, kecuali memang dibutuhkan dan sudah disetujui.

## 9. Checklist Integrasi Developer

- [ ] Semua asset sudah dipindahkan ke `public/assets/`.
- [ ] Nama file menggunakan `lowercase-kebab-case`.
- [ ] Tidak ada nama file dengan nomor urut atau spasi.
- [ ] Ekstensi sesuai format file aktual.
- [ ] Setiap asset berada di folder berdasarkan fungsinya.
- [ ] Path asset pada komponen Next.js sudah diuji.
- [ ] Teks alternatif (`alt`) menjelaskan fungsi gambar.
- [ ] Ukuran gambar sesuai ruang UI.
- [ ] Asset transparan sudah diperiksa alpha channel-nya.
- [ ] Gambar sudah dioptimasi untuk penggunaan web.
- [ ] Tidak ada asset yang tertukar antara ilustrasi fitur dan empty state.

## 10. Catatan

Dokumen ini adalah standar penamaan dan pengelompokan untuk 20 asset yang tercantum dalam katalog. Dokumen ini tidak menyatakan bahwa file gambar sudah dipindahkan atau diubah namanya secara otomatis. Developer perlu menerapkan pemetaan ini pada file gambar aktual.
