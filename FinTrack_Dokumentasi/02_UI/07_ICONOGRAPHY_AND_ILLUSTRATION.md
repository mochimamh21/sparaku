# FinTrack — Iconography & Illustration Guidelines

## 1. Tujuan
Menjaga ikon dan ilustrasi konsisten serta membantu pemahaman, bukan sekadar dekorasi.

## 2. Gaya ikon
- Gunakan satu keluarga ikon, direkomendasikan Lucide atau set outline sejenis.
- Stroke dan ukuran konsisten.
- Ukuran umum 16 px untuk inline, 20 px untuk kontrol, 24 px untuk navigasi.
- Gunakan ikon filled hanya untuk state aktif bila sistem ikon mendukung pasangan yang konsisten.

## 3. Pemetaan ikon konseptual
| Konsep | Ikon yang disarankan |
|---|---|
| Dashboard | Layout/dashboard |
| Transactions | Receipt/list |
| Income | Trending-up/arrow-down-to-line sesuai makna visual yang dipilih |
| Expense | Trending-down/arrow-up-from-line sesuai makna visual yang dipilih |
| Transfer | Arrow-left-right |
| Wallet | Wallet |
| Budget | Target/piggy-bank |
| Reports | Chart |
| Profile | User |
| Settings | Settings |
| Search | Search |
| Add | Plus |
| Edit | Pencil |
| Delete | Trash |

Pastikan ikon tidak menimbulkan makna terbalik; label teks tetap disertakan untuk aksi penting.

## 4. Ilustrasi
- Gunakan ilustrasi sederhana, ringan, dan ramah.
- Hindari ilustrasi yang terlalu ramai pada halaman data.
- Empty state boleh memakai ilustrasi kecil.
- Ilustrasi tidak boleh mengurangi fokus pada angka dan tindakan utama.
- Hindari gaya visual yang bertabrakan dengan identitas fresh dan energetic.

## 5. Warna ikon
- Ikon navigasi default menggunakan warna teks sekunder.
- Ikon aktif menggunakan warna primary.
- Ikon income/expense/transfer mengikuti token semantik.
- Jangan mengandalkan warna saja untuk menyampaikan tipe transaksi.

## 6. Aset
- Simpan aset lokal pada `public/assets/`.
- Gunakan nama file deskriptif dan konsisten.
- Optimalkan ukuran gambar.
- Gunakan SVG untuk ikon/ilustrasi vektor bila memungkinkan.
- Hindari mengunduh atau memakai aset yang tidak memiliki lisensi penggunaan yang sesuai.

## 7. Checklist
- [ ] Satu gaya ikon konsisten.
- [ ] Ikon memiliki label/accessible name bila interaktif.
- [ ] Ilustrasi tidak mengganggu informasi.
- [ ] Aset teroptimasi dan memiliki lisensi.
