# BUSINESS_LOGIC.md

# FinTrack — Business Logic Specification

> Dokumen acuan aturan bisnis dan perilaku sistem FinTrack.  
> Arsitektur: Next.js App Router + TypeScript + Supabase Auth + Supabase PostgreSQL + Row Level Security (RLS).  
> Status: Draft untuk implementasi MVP. Aturan yang masih membutuhkan keputusan produk ditandai pada bagian **Keputusan yang perlu dikonfirmasi**.

---

## 1. Tujuan Dokumen

Dokumen ini menjelaskan bagaimana FinTrack harus berperilaku ketika pengguna mengelola keuangan pribadi. Dokumen ini menjadi acuan developer untuk:
- Mengimplementasikan proses bisnis secara konsisten.
- Menghindari kesalahan perhitungan saldo dan laporan.
- Menentukan validasi sebelum data disimpan.
- Menjaga agar data setiap pengguna tetap terpisah.
- Menyusun pengujian untuk setiap fitur.

Dokumen ini melengkapi `FINTRACK_FEATURES.md`, `USER_FLOW.md`, `ARCHITECTURE.md`, dan `DATABASE_DESIGN.md`.

## 2. Prinsip Dasar Sistem

1. Setiap data keuangan dimiliki oleh satu pengguna.
2. Pengguna hanya boleh membaca dan mengubah data miliknya sendiri.
3. Semua nominal uang disimpan sebagai `numeric(14,2)` di PostgreSQL, bukan floating-point.
4. Mata uang MVP adalah IDR.
5. Transaksi adalah sumber utama perhitungan saldo dan laporan.
6. Transfer antar-wallet bukan pemasukan dan bukan pengeluaran.
7. Saldo wallet dihitung dari saldo awal ditambah atau dikurangi transaksi yang sah.
8. Perhitungan penting dilakukan di server dan database, bukan hanya di browser.
9. RLS Supabase wajib aktif pada tabel yang menyimpan data privat.
10. Jangan mempercayai `user_id`, saldo, atau total yang dikirim browser tanpa memverifikasi otorisasi dan aturan bisnis.

## 3. Istilah

| Istilah | Definisi |
|---|---|
| Wallet | Tempat pengguna menyimpan/mencatat uang, misalnya Tunai atau Bank |
| Income | Uang masuk ke wallet dari sumber pendapatan |
| Expense | Uang keluar dari wallet untuk pengeluaran |
| Transfer | Pemindahan uang dari satu wallet ke wallet lain milik pengguna yang sama |
| Opening balance | Saldo awal wallet saat mulai dicatat di FinTrack |
| Transaction date | Tanggal transaksi terjadi, bukan tanggal data dimasukkan |
| Budget | Batas pengeluaran untuk kategori dan periode tertentu |
| Actual expense | Total transaksi expense yang masuk dalam cakupan budget |
| Savings goal | Target jumlah uang yang ingin dikumpulkan |
| Recurring transaction | Transaksi terjadwal yang dibuat berulang |

## 4. Aturan Autentikasi dan Kepemilikan Data

### 4.1 Pengguna terautentikasi
- Pengguna harus login untuk mengakses dashboard dan fitur keuangan.
- Jika session tidak valid atau tidak tersedia, arahkan ke halaman login.
- Server harus memverifikasi pengguna melalui Supabase Auth.
- Jangan menggunakan `user_id` dari input form sebagai bukti identitas.

### 4.2 Kepemilikan data
- `profiles.id` mengikuti `auth.users.id`.
- Tabel data privat harus mempunyai `user_id` atau relasi kepemilikan yang dapat diverifikasi.
- Setiap query harus dibatasi oleh identitas pengguna yang terautentikasi.
- RLS menjadi lapisan perlindungan utama di database; pemeriksaan di aplikasi tidak menggantikan RLS.
- Jangan pernah mengekspos `SUPABASE_SERVICE_ROLE_KEY` ke browser.

### 4.3 Akses lintas pengguna
Jika pengguna mencoba membuka, mengubah, atau menghapus ID data milik pengguna lain:
- Database harus menolak akses melalui RLS.
- Aplikasi menampilkan pesan aman seperti “Data tidak ditemukan atau Anda tidak memiliki akses.”
- Jangan membocorkan apakah ID milik pengguna lain benar-benar ada.

## 5. Wallet dan Perhitungan Saldo

### 5.1 Membuat wallet
Input minimum:
- Nama wallet.
- Tipe wallet, sesuai enum/tabel yang ditetapkan pada database.
- Saldo awal.
- Mata uang (MVP: IDR).

Aturan:
- Nama wallet wajib diisi dan tidak hanya berisi spasi.
- Saldo awal harus angka valid dan tidak boleh negatif, kecuali produk nantinya mendukung saldo minus.
- Saldo awal dicatat sebagai `opening_balance`, bukan transaksi income.
- Wallet harus dimiliki pengguna yang sedang login.
- Wallet yang sudah dipakai transaksi tidak boleh dihapus secara permanen tanpa aturan penanganan transaksi.

### 5.2 Rumus saldo wallet

Untuk satu wallet:

```text
Saldo wallet =
  Saldo awal
  + Total income
  - Total expense
  + Total transfer masuk
  - Total transfer keluar
```

Secara konseptual:

```sql
balance =
  opening_balance
  + income_total
  - expense_total
  + transfer_in_total
  - transfer_out_total
```

Ketentuan:
- Hanya transaksi dengan `deleted_at is null` yang dihitung.
- Income menambah saldo wallet.
- Expense mengurangi saldo wallet.
- Transfer masuk menambah saldo wallet tujuan.
- Transfer keluar mengurangi saldo wallet sumber.
- Transfer tidak menambah total income atau expense.
- Gunakan decimal/numeric end-to-end; hindari perhitungan uang dengan JavaScript `number` tanpa strategi presisi yang sesuai.

### 5.3 Mengubah saldo awal
Perubahan saldo awal mengubah saldo saat ini dan saldo historis yang dihitung. Karena itu:
- MVP sebaiknya hanya mengizinkan perubahan saldo awal jika belum ada transaksi, atau
- menyediakan mekanisme penyesuaian saldo yang tercatat dan dapat diaudit.

Jangan mengubah saldo awal diam-diam setelah wallet memiliki riwayat transaksi.

### 5.4 Menghapus wallet
- Wallet yang belum memiliki transaksi dapat dihapus jika tidak direferensikan data lain.
- Wallet yang sudah memiliki transaksi sebaiknya diarsipkan/nonaktifkan, bukan dihapus permanen.
- Wallet yang menjadi sumber atau tujuan transfer tidak boleh dihapus selama transfer tersebut masih tercatat.
- UI harus menjelaskan alasan wallet tidak dapat dihapus.

## 6. Transaksi

### 6.1 Jenis transaksi

MVP menggunakan tiga jenis:
- `INCOME`
- `EXPENSE`
- `TRANSFER`

### 6.2 Data transaksi umum
Field bisnis yang diperlukan:
- Jenis transaksi.
- Nominal.
- Tanggal transaksi.
- Wallet terkait.
- Kategori untuk income/expense jika kategori diwajibkan.
- Catatan opsional.
- Kepemilikan pengguna.

Gunakan nama kolom yang konsisten dengan `DATABASE_DESIGN.md`.

### 6.3 Validasi umum
- Nominal wajib diisi.
- Nominal harus lebih besar dari nol.
- Nominal harus sesuai batas presisi dan skala database.
- Tanggal wajib valid.
- Wallet harus dimiliki pengguna yang sedang login dan dalam status aktif.
- Catatan opsional; batasi panjang karakter.
- Tolak nilai enum yang tidak dikenal.
- Validasi dilakukan di server meskipun form sudah melakukan validasi di browser.

### 6.4 Income
Aturan:
1. Pengguna memilih wallet penerima.
2. Pengguna memasukkan nominal, tanggal, kategori income, dan catatan opsional.
3. Server memverifikasi wallet dan kategori dimiliki/tersedia bagi pengguna.
4. Simpan satu transaksi bertipe `INCOME`.
5. Saldo wallet bertambah sesuai nominal.
6. Total income pada laporan bertambah sesuai nominal dan tanggal transaksi.

### 6.5 Expense
Aturan:
1. Pengguna memilih wallet sumber.
2. Pengguna memasukkan nominal, tanggal, kategori expense, dan catatan opsional.
3. Server memverifikasi wallet dan kategori.
4. Simpan satu transaksi bertipe `EXPENSE`.
5. Saldo wallet berkurang sesuai nominal.
6. Total expense dan pemakaian budget bertambah sesuai nominal dan tanggal transaksi.

Saldo wallet **boleh menjadi negatif** (keputusan #7, §19.1). Expense tidak pernah ditolak karena saldo kurang. Jika transaksi akan membuat saldo negatif, server mengembalikan peringatan `INSUFFICIENT_BALANCE` dan UI meminta konfirmasi sebelum menyimpan. Aturan ini berlaku sama di setiap halaman.

### 6.6 Transfer antar-wallet
Transfer direpresentasikan sebagai **satu record transaksi** bertipe `TRANSFER` yang menyimpan:
- `from_wallet_id`
- `to_wallet_id`
- nominal
- tanggal
- catatan opsional

Aturan:
1. Wallet sumber dan tujuan wajib dipilih.
2. Keduanya harus berbeda.
3. Keduanya harus dimiliki pengguna yang sama.
4. Nominal harus lebih besar dari nol.
5. Saldo wallet sumber tidak wajib mencukupi; jika transfer membuat saldo sumber negatif, UI meminta konfirmasi lebih dulu (keputusan #7, §19.1).
6. Simpan transfer secara atomik: seluruh operasi berhasil atau seluruhnya dibatalkan.
7. Saldo sumber berkurang dan saldo tujuan bertambah.
8. Transfer tidak dihitung sebagai income maupun expense pada laporan.
9. Transfer tidak masuk perhitungan budget pengeluaran.

**Penting:** Jangan menyimpan transfer sebagai dua transaksi income dan expense biasa. Cara itu akan membuat laporan pemasukan dan pengeluaran menjadi salah.

Untuk memastikan atomisitas, gunakan database function/RPC atau mekanisme transaksi database yang sesuai. Jangan mengandalkan dua request insert terpisah dari browser.

### 6.7 Mengedit transaksi
- Hanya pemilik transaksi yang dapat mengeditnya.
- Validasi ulang semua field.
- Perubahan jenis transaksi harus memvalidasi ulang field yang diwajibkan untuk jenis baru.
- Perubahan wallet, nominal, kategori, atau tanggal harus langsung tercermin dalam saldo, budget, dan laporan.
- Untuk transfer, validasi kembali kedua wallet dan aturan saldo.
- Jika transaksi berasal dari recurring transaction, tentukan apakah pengeditan satu kejadian memengaruhi jadwal berikutnya atau hanya kejadian tersebut.

### 6.8 Menghapus transaksi
- Hanya pemilik transaksi yang dapat menghapus.
- Penghapusan bersifat **soft delete** (keputusan #1, §19.1): isi `deleted_at`, baris tidak pernah dihapus fisik.
- Setelah dihapus, transaksi tidak lagi dihitung dalam saldo, laporan, atau budget — penyaringan `deleted_at is null` wajib ada di setiap query saldo, daftar, agregasi dashboard, dan realisasi budget. Satu tempat yang lupa menyaring membuat saldo dan laporan berbeda tanpa pesan error.
- Transaksi yang sudah dihapus tidak dapat diubah, dan tidak muncul di daftar mana pun pada MVP (tidak ada UI pemulihan).

## 7. Kategori

### 7.1 Kategori bawaan
- Sediakan kategori default untuk income dan expense.
- Kategori default dapat digunakan semua pengguna, tetapi tidak boleh diedit oleh pengguna jika memang bersifat sistem.
- Seed kategori dilakukan melalui migration/seed script yang dapat dijalankan ulang tanpa membuat duplikat.

### 7.2 Kategori kustom
- Pengguna dapat membuat kategori miliknya sendiri.
- Kategori mempunyai jenis yang sesuai, misalnya income atau expense.
- Nama kategori wajib diisi.
- Jangan izinkan kategori expense dipakai untuk income, atau sebaliknya.
- Kategori yang sudah digunakan transaksi sebaiknya diarsipkan, bukan dihapus permanen.
- Validasi kepemilikan kategori di server dan database.

## 8. Budget / Anggaran

### 8.1 Membuat budget
Data minimum:
- Kategori expense.
- Batas nominal.
- Periode budget (misalnya bulanan).
- Tanggal/periode mulai dan akhir sesuai desain database.

Aturan:
- Budget hanya untuk kategori pengeluaran pada MVP.
- Nominal batas harus lebih besar dari nol.
- Kategori harus valid dan dapat digunakan pengguna.
- **Satu kategori hanya boleh punya satu budget per periode** (keputusan #5, §19.1). Ditegakkan unique constraint di database, bukan hanya di server action, supaya dua request bersamaan tidak dapat membuat dua budget kembar.
- Satu periode budget adalah satu bulan kalender penuh: tanggal 1 sampai hari terakhir bulan yang sama.
- Budget tidak memindahkan atau mengunci uang pada wallet.

### 8.2 Perhitungan realisasi budget

```text
Realisasi budget =
  Jumlah expense pada kategori dan periode budget
```

```text
Sisa budget = Batas budget - Realisasi budget
```

```text
Persentase pemakaian =
  (Realisasi budget / Batas budget) × 100%
```

Ketentuan:
- Hanya transaksi `EXPENSE` yang dihitung.
- Transaksi harus cocok dengan kategori dan periode budget.
- Transfer tidak dihitung.
- Income tidak dihitung.
- Transaksi dengan `deleted_at` terisi tidak dihitung.
- Jika realisasi melebihi batas, tampilkan kondisi over budget; jangan mengubah transaksi secara otomatis.
- Jika batas budget nol tidak diperbolehkan, tangani sebagai validasi, bukan membagi dengan nol.

### 8.3 Perubahan transaksi
Mengedit atau menghapus expense harus memperbarui realisasi budget berdasarkan data transaksi terbaru. Hindari menyimpan angka realisasi terpisah kecuali ada strategi sinkronisasi yang jelas.

## 9. Dashboard

Dashboard merangkum data pengguna yang sedang login.

Komponen utama:
- Total saldo seluruh wallet aktif.
- Total income pada periode terpilih.
- Total expense pada periode terpilih.
- Selisih/net cash flow pada periode terpilih.
- Ringkasan transaksi terbaru.
- Ringkasan budget (jika sudah tersedia).

Rumus:

```text
Total saldo = jumlah saldo seluruh wallet aktif
Net cash flow = total income - total expense
```

Ketentuan:
- Transfer tidak dihitung sebagai income/expense.
- Saldo adalah posisi uang saat ini berdasarkan saldo awal dan seluruh transaksi yang valid.
- Income/expense dashboard mengikuti filter periode yang dipilih.
- Zona waktu dan batas awal/akhir tanggal harus konsisten.
- Semua query harus dibatasi pada pengguna yang login.

## 10. Laporan dan Grafik

### 10.1 Ringkasan laporan
Laporan minimal:
- Income per periode.
- Expense per periode.
- Net cash flow.
- Expense per kategori.
- Tren income dan expense dari waktu ke waktu.

### 10.2 Aturan agregasi
- Income hanya berasal dari transaksi `INCOME`.
- Expense hanya berasal dari transaksi `EXPENSE`.
- Transfer dikecualikan dari ringkasan income dan expense.
- Filter tanggal menggunakan tanggal transaksi, bukan waktu data dibuat.
- Filter kategori dan wallet harus diterapkan konsisten pada angka ringkasan dan grafik.
- Total grafik harus dapat direkonsiliasi dengan total ringkasan untuk filter yang sama.

### 10.3 Rentang tanggal
- Tetapkan satu aturan inklusif/eksklusif untuk batas tanggal dan gunakan konsisten.
- Untuk laporan bulanan, gunakan awal bulan sampai sebelum awal bulan berikutnya agar tidak bergantung pada jam akhir hari.
- Simpan tanggal transaksi sesuai tipe kolom yang disepakati pada database; tangani zona waktu secara konsisten.

## 11. Ekspor CSV

- Ekspor hanya data milik pengguna yang login.
- Terapkan filter periode, jenis, wallet, dan kategori yang sama dengan tampilan laporan jika ekspor berasal dari laporan.
- Kolom dan urutan kolom harus konsisten.
- Nominal diekspor sebagai nilai numerik yang dapat dibaca spreadsheet.
- Transfer tetap diberi tipe `TRANSFER` dan menampilkan wallet sumber serta tujuan.
- Jangan mengubah transfer menjadi income/expense pada file ekspor.
- Lindungi dari CSV formula injection: nilai teks yang diawali karakter seperti `=`, `+`, `-`, atau `@` harus dinetralkan saat diekspor sesuai strategi keamanan CSV.

## 12. Savings Goals (P1 / Setelah MVP)

- Pengguna dapat membuat target tabungan dengan nama, target nominal, dan target tanggal opsional.
- Target nominal harus lebih besar dari nol.
- Progress dihitung dari kontribusi yang tercatat terhadap goal.
- Jangan menghitung transfer wallet biasa sebagai kontribusi goal secara otomatis kecuali pengguna secara eksplisit menandainya sebagai kontribusi.
- Rumus:

```text
Progress (%) = (Jumlah kontribusi / Target nominal) × 100%
Sisa target = Target nominal - Jumlah kontribusi
```

- Progress tampilan dapat dibatasi maksimum 100%, tetapi nilai kontribusi aktual tetap harus ditampilkan secara benar jika melebihi target.
- Tentukan apakah kontribusi goal merupakan catatan terpisah atau terhubung dengan transaksi sebelum implementasi.

## 13. Recurring Transactions (P1 / Setelah MVP)

- Pengguna dapat menentukan template transaksi berulang, nominal, wallet, kategori, frekuensi, tanggal mulai, dan tanggal akhir opsional.
- Template bukan transaksi aktual sampai sebuah kejadian dijalankan.
- Sistem harus mencegah transaksi ganda untuk jadwal yang sama.
- Buat identitas unik untuk setiap kejadian terjadwal, misalnya kombinasi recurring template ID dan scheduled date.
- Proses pembuatan transaksi harus idempotent: menjalankan job yang sama dua kali tidak boleh membuat dua transaksi.
- Jika wallet/kategori tidak aktif atau tidak lagi tersedia, tandai kejadian untuk ditinjau; jangan membuat transaksi diam-diam.
- Zona waktu dan perilaku tanggal seperti tanggal 29–31 harus ditentukan.

## 14. Notifications (P1 / Setelah MVP)

Contoh notifikasi:
- Budget mendekati batas.
- Budget terlampaui.
- Pengingat transaksi berulang.
- Target tabungan tercapai.

Aturan:
- Notifikasi hanya dapat dibaca/dikelola pemiliknya.
- Hindari membuat notifikasi duplikat untuk kejadian yang sama.
- Notifikasi tidak boleh menjadi sumber kebenaran saldo atau transaksi.
- Pengiriman email/push memerlukan integrasi tambahan dan tidak termasuk asumsi MVP.

## 15. Profile dan Preferences

- Pengguna dapat mengubah informasi profil yang diizinkan.
- Preferensi seperti format tanggal, tema, atau zona waktu tidak boleh mengubah nilai transaksi yang tersimpan.
- Data profil tidak boleh digunakan untuk mengakses data keuangan pengguna lain.
- Validasi format dan panjang input dilakukan di server.

## 16. Arsitektur Implementasi Aturan Bisnis

### 16.1 Pembagian tanggung jawab

| Lapisan | Tanggung jawab |
|---|---|
| UI / Client Components | Menampilkan data, mengumpulkan input, validasi kenyamanan pengguna |
| Server Components | Mengambil data untuk render halaman di server |
| Server Actions | Menangani mutasi dari UI Next.js seperti create/update/delete |
| Route Handlers | Menyediakan HTTP API untuk integrasi, mobile app, webhook, atau kebutuhan eksternal |
| Supabase Auth | Identitas dan session pengguna |
| Supabase PostgreSQL | Penyimpanan data dan constraint |
| RLS | Membatasi akses data berdasarkan pengguna |
| Database function/RPC | Operasi yang perlu atomik atau konsisten di database, misalnya transfer |

### 16.2 Aturan untuk Server Actions
Setiap Server Action yang mengubah data harus:
1. Memverifikasi session pengguna di server.
2. Memvalidasi input di server menggunakan schema validator.
3. Memastikan wallet, kategori, dan relasi terkait dapat diakses pengguna.
4. Menjalankan operasi dengan Supabase client yang memakai session pengguna.
5. Mengandalkan RLS sebagai perlindungan tambahan.
6. Mengembalikan hasil terstruktur, misalnya `{ success, data, message }`.
7. Tidak mengirim secret atau detail database internal ke client.
8. Memicu revalidation/refresh data yang relevan setelah mutasi berhasil.

Contoh nama fungsi:
- `createTransaction`
- `updateTransaction`
- `deleteTransaction`
- `createWallet`
- `updateWallet`
- `archiveWallet`
- `createBudget`
- `updateBudget`

### 16.3 Aturan untuk Route Handlers
Jangan membuat endpoint hanya untuk meniru setiap Server Action. Buat Route Handler ketika ada kebutuhan HTTP yang jelas, misalnya:
- `/api/mobile/...` untuk client non-Next.js.
- `/api/webhooks/...` untuk menerima callback layanan eksternal.
- Endpoint integrasi yang membutuhkan kontrak HTTP stabil.

Setiap endpoint tetap harus memverifikasi autentikasi/otorisasi, memvalidasi input, menerapkan rate limiting jika sesuai, dan mengembalikan status HTTP yang benar.

### 16.4 Validasi dan constraint database
Validasi harus berlapis:
- UI untuk feedback cepat.
- Server untuk mencegah input tidak sah.
- Database constraint/RLS untuk integritas dan keamanan akhir.

Jangan mengandalkan validasi UI saja.

## 17. Penanganan Error

Gunakan pesan yang aman dan mudah dipahami:
- `UNAUTHENTICATED`: pengguna belum login.
- `VALIDATION_ERROR`: input tidak valid.
- `NOT_FOUND`: data tidak ditemukan atau tidak dapat diakses.
- `INSUFFICIENT_BALANCE`: peringatan bahwa saldo wallet akan menjadi negatif. Bukan penolakan — transaksi tetap disimpan setelah pengguna mengonfirmasi (keputusan #7, §19.1).
- `CONFLICT`: data bertentangan, misalnya wallet sumber dan tujuan sama atau jadwal duplikat.
- `INTERNAL_ERROR`: kegagalan tak terduga.

Ketentuan:
- Jangan tampilkan stack trace, SQL, token, atau secret ke pengguna.
- Catat detail teknis di server log tanpa menyimpan informasi sensitif yang tidak diperlukan.
- Tampilkan pesan yang sesuai konteks dan sediakan kesempatan mencoba kembali bila aman.

## 18. Test Cases Minimum

### Wallet
- Membuat wallet dengan saldo awal nol.
- Membuat wallet dengan saldo awal positif.
- Menolak nama kosong.
- Menolak saldo awal negatif jika tidak didukung.
- Memastikan pengguna tidak dapat membaca wallet pengguna lain.

### Income
- Income menambah saldo wallet.
- Income menambah total income laporan.
- Kategori expense tidak dapat digunakan untuk income.
- Mengedit nominal income memperbarui saldo dan laporan.

### Expense
- Expense mengurangi saldo wallet.
- Expense menambah realisasi budget.
- Expense masuk laporan pada tanggal transaksi yang benar.
- Menghapus expense mengurangi realisasi budget dan mengembalikan saldo hasil perhitungan.

### Transfer
- Transfer mengurangi wallet sumber.
- Transfer menambah wallet tujuan.
- Transfer tidak mengubah total income.
- Transfer tidak mengubah total expense.
- Transfer tidak dihitung dalam budget.
- Menolak transfer ke wallet yang sama.
- Menolak transfer ke wallet milik pengguna lain.
- Simulasi kegagalan harus memastikan tidak ada transfer setengah tersimpan.
- Percobaan request berulang tidak boleh menggandakan transfer jika mekanisme idempotency diterapkan.

### Budget
- Hanya expense pada kategori dan periode yang cocok yang dihitung.
- Income dan transfer tidak dihitung.
- Over budget ditampilkan ketika realisasi melebihi batas.
- Transaksi yang diubah/dihapus memperbarui realisasi.

### Laporan
- Total income dan expense sesuai transaksi.
- Transfer dikecualikan.
- Filter periode bekerja di batas tanggal.
- Grafik dan ringkasan menggunakan filter yang sama.

### Security
- Pengguna A tidak dapat membaca data pengguna B.
- Pengguna A tidak dapat mengubah/menghapus data pengguna B.
- Mengirim `user_id` palsu dari client tidak memberi akses.
- Service role key tidak terdapat dalam bundle browser.

## 19. Keputusan yang Perlu Dikonfirmasi Sebelum Implementasi

Tabel ini adalah **satu-satunya daftar keputusan terbuka** untuk proyek ini. Sebelumnya daftar serupa tersebar di empat dokumen (`01_PRODUCT/USER_FLOW.md` §22, dokumen ini §19, `05_DATABASE/DATABASE_DESIGN.md` §13, `10_PROJECT_MANAGEMENT/PROJECT_ROADMAP_AND_TASK_BREAKDOWN.md` §9) tanpa saling menunjuk, sehingga sembilan keputusan hanya tercatat di satu tempat. Ketiga daftar lain kini menunjuk ke sini.

Kolom **Memblokir** menyatakan tahap roadmap paling awal yang tidak boleh dimulai sebelum keputusan diambil. Keputusan bertanda **Tahap 1** menentukan bentuk kolom atau constraint, jadi harus selesai **sebelum migration awal ditulis**, bukan sebelum production.

Per 16 Desember 2026, keenam keputusan Tahap 1 (#1, #2, #3, #5, #6, #7) sudah diambil dan dicatat di §19.1 beserta konsekuensi implementasinya. Keputusan #4 pindah ke §19.6 karena ternyata sudah terjawab DDL. Tidak ada lagi keputusan Tahap 1 yang terbuka. Nomor keputusan tidak pernah dipakai ulang, sehingga referensi lama tetap sahih.

### 19.1 Tahap 1 — sudah diputuskan (database dan security)

| # | Keputusan | Keputusan atau rekomendasi | Asal |
|---|---|---|---|
| 1 | **Penghapusan transaksi:** hard delete, atau soft delete/status pembatalan agar riwayat dapat diaudit? Menentukan kolom `deleted_at`/`status` dan filter di seluruh query. | **DIPUTUSKAN: soft delete.** Tambahkan `deleted_at timestamptz` pada `transactions`. Setiap query, view perhitungan saldo (`DATABASE_DESIGN` §9), dan agregasi dashboard wajib memfilter `deleted_at is null` — kelalaian satu tempat saja membuat saldo dan laporan tidak konsisten. Keputusan ini mengalahkan konvensi `DATABASE_DESIGN` §3 yang semula menyatakan soft delete tidak dipakai pada MVP; baris itu sudah dikoreksi agar menunjuk ke sini. | Keempat daftar |
| 2 | **Timezone:** timezone bisnis aplikasi. (Pertanyaan asli juga menyebut tipe penyimpanan, tetapi itu sudah final: `transaction_date date`, ditetapkan di `DATABASE_DESIGN` §4.4, DDL-nya, dan §3 Konvensi.) | **DIPUTUSKAN: `Asia/Jakarta`.** Ikut memperbaiki satu bug nyata: `transaction_date date not null default current_date` menghitung `current_date` memakai timezone server, yang di Supabase adalah UTC. Transaksi yang dibuat pukul 00:00–07:00 WIB karenanya tersimpan bertanggal **hari sebelumnya**, merembet ke batas periode budget, ringkasan dashboard, dan laporan. Ganti default menjadi `(current_timestamp at time zone 'Asia/Jakarta')::date`, dan hitung "hari ini" di server action memakai timezone yang sama — jangan mengandalkan timezone browser maupun server. | USER_FLOW §22 |
| 3 | **Transaksi tanpa kategori:** diperbolehkan atau tidak? (Kolomnya sudah wajib nullable karena CHECK mensyaratkan `category_id is null` untuk `TRANSFER`. Yang terbuka: apakah CHECK itu diperketat agar income/expense wajib berkategori.) | **DIPUTUSKAN: income dan expense boleh tanpa kategori.** CHECK **tidak** diperketat. Konsekuensinya: laporan dan grafik per kategori harus menyediakan bucket "Tanpa kategori", dan budget per kategori tidak pernah mencakup transaksi tanpa kategori. | DATABASE_DESIGN §13 |
| 5 | **Budget per kategori:** apakah satu kategori hanya boleh punya satu budget per periode? | **DIPUTUSKAN: ya, satu budget per kategori per periode**, ditegakkan `unique (user_id, category_id, start_date)` di database — bukan hanya di server action, supaya dua request bersamaan tidak bisa membuat budget kembar. Dua hal ikut diputuskan karena constraint-nya tidak bisa benar tanpa itu: (a) **cakupan budget adalah kategori expense saja** — `category_id` jadi NOT NULL dan kolom `wallet_id` dihapus dari `budgets`, karena `FINTRACK_FEATURES` §3.6 dan UI hanya mengenal budget per kategori, sementara kolom nullable membuat unique constraint tidak menggigit (di PostgreSQL dua NULL dianggap berbeda, sehingga budget "seluruh pengeluaran" bisa dibuat berkali-kali untuk periode yang sama); (b) **satu periode = satu bulan kalender penuh** — `start_date` wajib tanggal 1 dan `end_date` hari terakhir bulan yang sama, sebab tanpa itu dua budget bulanan dengan rentang berbeda-tapi-tumpang-tindih tetap lolos unique constraint. Validasi kategori budget juga ditegakkan trigger `budgets_validate_category`: sebelumnya aturan "kategori harus milik user atau kategori sistem" tertulis di `DATABASE_DESIGN` §4.5 tanpa FK maupun trigger yang menegakkannya. | BUSINESS_LOGIC §19, ROADMAP §9 |
| 6 | **Kategori sistem:** dapat disembunyikan pengguna, atau hanya dipakai apa adanya? | **DIPUTUSKAN: tidak ada penyembunyian pada MVP** — kategori sistem dipakai apa adanya. Penyembunyian tidak bisa diwujudkan dengan kolom pada `categories`: baris sistem (`user_id is null`, `is_system = true`) dipakai bersama semua pengguna, sehingga menandainya tersembunyi akan menyembunyikannya untuk semua orang. Fitur ini menuntut tabel baru (`user_hidden_categories`), satu-satunya keputusan Tahap 1 yang menambah tabel. Karena itu ditunda ke pasca-MVP. | DATABASE_DESIGN §13 |
| 7 | **Saldo negatif:** apakah expense/transfer boleh membuat saldo wallet negatif, atau ditolak jika saldo tidak cukup? | **DIPUTUSKAN: boleh negatif, dengan konfirmasi.** Transaksi tidak pernah ditolak karena saldo kurang. Jika sebuah expense atau transfer akan membuat saldo wallet menjadi negatif, server mengembalikan peringatan `INSUFFICIENT_BALANCE` dan UI meminta konfirmasi ("saldo akan menjadi −Rp X, lanjutkan?"); setelah dikonfirmasi, transaksi disimpan. Alasannya: FinTrack mencatat uang, bukan menggerakkannya — menolak mencatat pengeluaran yang benar-benar terjadi hanya membuat catatannya salah, dan akan menghukum pengguna yang memasukkan pengeluaran lebih dulu sebelum pemasukannya. Saldo negatif justru sinyal berguna bahwa ada pemasukan yang belum tercatat. Tidak ada kolom izin saldo negatif per wallet — kalau negatif diizinkan secara umum, kolom itu tidak punya alasan untuk ada. | USER_FLOW §22, BUSINESS_LOGIC §19, ROADMAP §9; varian "saldo awal boleh negatif" di DATABASE_DESIGN §13 |

### 19.2 Tahap 1 — masih terbuka

**Tidak ada.** Keenam keputusan Tahap 1 sudah diambil dan tercatat di §19.1. Migration awal tidak lagi diblokir keputusan bisnis mana pun.


### 19.3 Memblokir Tahap 2 — Authentication

| # | Keputusan | Rekomendasi default MVP | Asal |
|---|---|---|---|
| 8 | **Email verification:** apakah verifikasi email wajib sebelum dashboard dapat digunakan? | Belum ada. | USER_FLOW §22 |

### 19.4 Memblokir Tahap 3 — Core finance

| # | Keputusan | Rekomendasi default MVP | Asal |
|---|---|---|---|
| 9 | **Saldo awal:** apakah saldo awal boleh diedit setelah transaksi pertama dibuat? | Kunci saldo awal setelah transaksi pertama; gunakan penyesuaian saldo untuk koreksi. | BUSINESS_LOGIC §19, ROADMAP §9 |
| 10 | **Tanggal transaksi:** apakah pengguna boleh memasukkan transaksi bertanggal masa depan? | Izinkan hanya jika memang dibutuhkan produk; jika tidak, batasi sampai hari ini. | BUSINESS_LOGIC §19, ROADMAP §9 |

### 19.5 Memblokir fitur pasca-MVP

Savings goals, recurring transactions, notifications, dan import CSV berada di luar MVP (`PROJECT_ROADMAP` §8; import CSV P1 di `FINTRACK_FEATURES` §3.12). Keputusan berikut boleh ditunda — **kecuali** tabel terkait ikut dibuat pada migration awal, yang akan menaikkannya ke Tahap 1.

| # | Keputusan | Rekomendasi default MVP | Asal |
|---|---|---|---|
| 11 | **Savings contribution:** apakah kontribusi tabungan dicatat sebagai data goal terpisah atau melalui transaksi yang ditautkan? | Tunda sampai alur transaksi dasar stabil. | USER_FLOW §22, BUSINESS_LOGIC §19, ROADMAP §9; varian cakupan di DATABASE_DESIGN §13 |
| 12 | **Eksekusi recurring:** dibuat otomatis melalui scheduled job, atau setelah pengguna mengonfirmasi pengingat? | Tunda sampai alur transaksi dasar stabil. | USER_FLOW §22, BUSINESS_LOGIC §19, ROADMAP §9 |
| 13 | **Kanal notifikasi:** hanya di dalam aplikasi, atau juga email? | Belum ada. | USER_FLOW §22 |
| 14 | **Import CSV:** bagaimana menangani transaksi duplikat saat impor? | Belum ada. | USER_FLOW §22 |

### 19.6 Sudah terjawab di dokumen lain — tutup, jangan tanyakan lagi

| Keputusan | Jawaban | Sumber |
|---|---|---|
| **IDR-only sepanjang MVP?** | Ya. Multi-currency adalah fitur pasca-MVP. | `FINTRACK_FEATURES` §1, `USER_FLOW`, `BUSINESS_LOGIC` §1, `VALIDATION_AND_ERROR_HANDLING` §3, `FRONTEND_COMPONENT_ARCHITECTURE` §7, `PROJECT_ROADMAP` §8 |
| **Mekanisme password recovery?** | Alur reset password Supabase Auth. | `06_SECURITY/AUTHENTICATION_AND_SECURITY.md`, `PROJECT_ROADMAP` Tahap 2 |
| **Saldo awal diisi saat membuat wallet?** | Ya — validasi saldo awal sudah dispesifikasikan. Konfirmasi eksplisit tetap disarankan. | `VALIDATION_AND_ERROR_HANDLING` §3 Wallet |
| **Periode budget: bulanan saja atau rentang bebas?** (dulu keputusan #4) | Bulanan saja. DDL sudah menetapkan `period text not null default 'MONTHLY' check (period in ('MONTHLY'))`, dengan `start_date`/`end_date` dan `check (end_date >= start_date)` yang membawa rentangnya. Rentang bebas berarti melonggarkan CHECK itu, jadi tergolong perubahan pasca-MVP. | `DATABASE_DESIGN` §4.5 dan DDL `budgets` |
| **Saldo awal boleh negatif?** (varian dari keputusan #7) | Tidak. `check (opening_balance >= 0)` sudah ada di DDL `wallets`, dan `DATABASE_DESIGN` §4.2 menyatakan peninjauan ulang diperlukan jika produk nanti mengizinkannya. | `DATABASE_DESIGN` §4.2 dan DDL `wallets` |

### 19.7 Catatan implementasi — `INSUFFICIENT_BALANCE`

Celah penegakan yang dicatat di sini sudah **tertutup** oleh keputusan #7. Riwayatnya: kode error sudah terdaftar di `04_BACKEND/VALIDATION_AND_ERROR_HANDLING.md` §4 dan feedback UI-nya dijanjikan di `02_UI/03_PAGE_LAYOUT_SPECIFICATION.md`, tetapi tidak satu pun dari tiga lapisan penegakan yang memuatnya, karena kebijakan saldo negatifnya sendiri belum diputuskan.

Keputusan #7 menutupnya dengan mengubah sifat kodenya, bukan dengan menambah penegakan: `INSUFFICIENT_BALANCE` kini **kode peringatan**, bukan penolakan. Akibatnya:

- **Urutan 9 langkah wajib (`API_AND_SERVER_ACTIONS` §5) tidak berubah.** Tidak ada langkah cek saldo yang memblokir.
- **Tidak ada constraint database.** Memang tidak mungkin: saldo dihitung dari agregasi baris lain, sedangkan CHECK hanya boleh melihat barisnya sendiri. Penegakan di lapisan database hanya bisa lewat function/RPC — dan dengan kebijakan peringatan, itu tidak dibutuhkan.
- **Tidak ada race condition.** Karena tidak ada transaksi yang ditolak, tidak ada invariant yang bisa dilanggar dua request bersamaan. Ini sengaja: penegakan keras di server action saja akan membuat dua expense bersamaan sama-sama lolos cek lalu sama-sama tersimpan, menghasilkan saldo negatif tanpa jejak error.
- **Yang dibutuhkan:** server menghitung saldo saat submit untuk menentukan perlu-tidaknya peringatan, dan UI menampilkan dialog konfirmasi. Keduanya tidak memengaruhi kebenaran data — kalau perhitungan peringatannya meleset, yang hilang hanya peringatannya.

## 20. Definition of Done

Sebuah fitur dianggap selesai jika:
- Aturan bisnis dalam dokumen ini sudah diterapkan.
- Validasi client dan server tersedia.
- RLS dan constraint database diuji.
- Kondisi sukses dan gagal ditangani.
- Saldo, dashboard, budget, dan laporan tetap konsisten.
- Test cases terkait lulus.
- Tidak ada secret yang terekspos ke browser.
- Dokumentasi fitur diperbarui jika aturan berubah.

---

**Catatan:** Dokumen ini adalah spesifikasi bisnis awal. Selaraskan nama kolom, enum, relasi, dan constraint dengan `DATABASE_DESIGN.md` sebelum menulis migration atau kode produksi. Uji seluruh operasi finansial pada environment development terlebih dahulu.
