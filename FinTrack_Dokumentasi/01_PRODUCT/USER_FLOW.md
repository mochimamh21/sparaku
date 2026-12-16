# FinTrack — User Flow

**Dokumen:** User Flow & Application Flow  
**Produk:** FinTrack — Personal Finance Tracker  
**Versi:** 1.0  
**Status:** Acuan alur pengguna untuk desain UI dan implementasi frontend/backend  
**Bahasa antarmuka:** Bahasa Indonesia sebagai default  
**Mata uang MVP:** Rupiah (IDR)

---

## 1. Tujuan Dokumen

Dokumen ini menjelaskan perjalanan pengguna dan alur interaksi utama di FinTrack. Dokumen digunakan oleh UI/UX designer, frontend developer, backend developer, dan QA untuk memahami:

- Bagaimana pengguna masuk dan mulai menggunakan aplikasi.
- Bagaimana pengguna mencatat pemasukan, pengeluaran, dan transfer.
- Bagaimana pengguna mengelola wallet, kategori, budget, dan savings goals.
- Bagaimana data ditampilkan pada dashboard dan laporan.
- Bagaimana aplikasi menangani kondisi kosong, validasi, kegagalan, dan tindakan berisiko.

Dokumen ini melengkapi:

- `FINTRACK_FEATURES.md` — cakupan dan aturan fitur.
- `FINTRACK_ASSET_NAMING_GUIDELINE.md` — penamaan dan lokasi asset.
- `UI_UX_GUIDELINES.md` — standar tampilan dan interaksi.

Jika ada perbedaan aturan bisnis, `FINTRACK_FEATURES.md` dan spesifikasi business logic menjadi acuan utama. Dokumen ini berfokus pada urutan interaksi pengguna.

## 2. Aktor dan Peran

| Aktor | Deskripsi | Hak akses utama |
|---|---|---|
| Guest | Pengunjung yang belum login | Login, registrasi, pemulihan password |
| Registered User | Pengguna yang sudah memiliki akun | Mengakses dan mengelola data keuangannya sendiri |
| System | Aplikasi dan layanan backend | Validasi, kalkulasi, penyimpanan, notifikasi, dan penyajian data |

Setiap pengguna hanya boleh melihat dan mengelola data yang menjadi miliknya.

## 3. Peta Navigasi Aplikasi

```text
FinTrack
├── Public / Authentication
│   ├── Welcome
│   ├── Login
│   ├── Register
│   ├── Forgot Password
│   └── Reset Password
│
└── Authenticated Application
    ├── Dashboard
    ├── Transactions
    │   ├── Transaction List
    │   ├── Add Transaction
    │   ├── Transaction Detail
    │   ├── Edit Transaction
    │   └── Transfer
    ├── Wallets
    │   ├── Wallet List
    │   ├── Add Wallet
    │   ├── Wallet Detail
    │   └── Edit Wallet
    ├── Categories
    │   ├── Category List
    │   ├── Add Category
    │   └── Edit Category
    ├── Budgets
    │   ├── Budget Overview
    │   ├── Create Budget
    │   └── Edit Budget
    ├── Savings Goals
    │   ├── Goals Overview
    │   ├── Create Goal
    │   ├── Goal Detail
    │   └── Add Contribution
    ├── Reports
    ├── Notifications
    └── Settings / Profile
```

Navigasi aktual dapat menempatkan Categories dan Recurring Transactions sebagai submenu atau bagian dari Transactions. Penempatan visual mengikuti `UI_UX_GUIDELINES.md`.

## 4. Global Application Flow

```mermaid
flowchart TD
    A[User membuka FinTrack] --> B{Sudah login?}
    B -- Tidak --> C[Welcome / Login]
    C --> D{Pilih tindakan}
    D --> E[Login]
    D --> F[Register]
    D --> G[Forgot Password]
    F --> H[Validasi dan buat akun]
    H --> E
    G --> I[Proses reset password]
    I --> E
    E --> J{Kredensial valid?}
    J -- Tidak --> K[Tampilkan pesan error]
    K --> E
    J -- Ya --> L[Masuk ke Dashboard]
    B -- Ya --> L
    L --> M[Pengguna memilih fitur]
    M --> N[Transactions]
    M --> O[Wallets]
    M --> P[Budgets]
    M --> Q[Savings Goals]
    M --> R[Reports]
    M --> S[Settings / Profile]
    N --> L
    O --> L
    P --> L
    Q --> L
    R --> L
    S --> L
```

### Aturan global

1. Halaman privat hanya dapat dibuka oleh pengguna yang sudah terautentikasi.
2. Jika sesi tidak valid atau kedaluwarsa, aplikasi menjalankan alur autentikasi ulang sesuai mekanisme keamanan.
3. Data yang dimuat harus dibatasi berdasarkan pengguna yang sedang login.
4. Setelah operasi berhasil, UI memperbarui data terkait tanpa menampilkan data lama.
5. Jika operasi gagal, tampilkan pesan yang jelas dan pertahankan input pengguna jika aman dilakukan.
6. Logout mengakhiri sesi dan mengarahkan pengguna ke halaman login atau welcome.

## 5. Authentication Flow

### 5.1 Registration

```mermaid
flowchart TD
    A[Welcome] --> B[Pilih Daftar]
    B --> C[Form Registrasi]
    C --> D[Isi nama, email, password]
    D --> E[Submit]
    E --> F{Input valid?}
    F -- Tidak --> G[Tampilkan validasi field]
    G --> C
    F -- Ya --> H[Backend memeriksa email]
    H --> I{Email sudah digunakan?}
    I -- Ya --> J[Tampilkan informasi email terdaftar]
    J --> C
    I -- Tidak --> K[Buat akun]
    K --> L{Registrasi berhasil?}
    L -- Tidak --> M[Tampilkan error dan opsi coba lagi]
    M --> C
    L -- Ya --> N[Masuk atau lanjut verifikasi sesuai kebijakan]
    N --> O[Onboarding / Setup awal]
```

**Input minimum yang direncanakan:**

- Nama.
- Email.
- Password.
- Konfirmasi password bila digunakan pada desain form.

**Validasi:**

- Format email valid.
- Password memenuhi kebijakan keamanan.
- Password dan konfirmasi sama jika konfirmasi disediakan.
- Email belum digunakan.
- Persetujuan syarat penggunaan jika produk menerapkannya.

### 5.2 Login

```mermaid
flowchart TD
    A[Halaman Login] --> B[Masukkan email dan password]
    B --> C[Klik Masuk]
    C --> D{Input valid?}
    D -- Tidak --> E[Tampilkan validasi]
    E --> A
    D -- Ya --> F[Autentikasi ke backend]
    F --> G{Berhasil?}
    G -- Tidak --> H[Tampilkan pesan aman]
    H --> A
    G -- Ya --> I[Buat sesi pengguna]
    I --> J[Dashboard]
```

Perilaku:

- Password dapat ditampilkan/disembunyikan.
- Submit menampilkan loading state.
- Tombol submit dinonaktifkan selama request berlangsung.
- Pesan gagal tidak membocorkan apakah password atau informasi sensitif tertentu cocok, kecuali kebijakan produk menyatakan sebaliknya.
- Pengguna yang sudah login tidak perlu kembali ke halaman login saat membuka route privat.

### 5.3 Forgot & Reset Password

1. Pengguna memilih "Lupa password".
2. Pengguna memasukkan email.
3. Sistem menampilkan konfirmasi bahwa instruksi pemulihan akan dikirim jika akun sesuai.
4. Pengguna mengikuti tautan atau kode pemulihan.
5. Pengguna memasukkan password baru.
6. Sistem memvalidasi token/kode dan password baru.
7. Jika berhasil, pengguna mendapat konfirmasi dan dapat login kembali.

Jangan mengungkapkan apakah sebuah email terdaftar melalui pesan yang terlalu spesifik.

### 5.4 Logout

1. Pengguna membuka menu profil.
2. Pengguna memilih Logout.
3. Sistem mengakhiri sesi/token sesuai mekanisme backend.
4. UI membersihkan state privat.
5. Pengguna diarahkan ke halaman publik.

Konfirmasi logout bersifat opsional; gunakan jika sesuai dengan pola produk.

## 6. First-time User & Onboarding Flow

```mermaid
flowchart TD
    A[Registrasi berhasil] --> B[Welcome Onboarding]
    B --> C[Penjelasan manfaat FinTrack]
    C --> D[Setup Wallet pertama]
    D --> E{Wallet berhasil dibuat?}
    E -- Tidak --> F[Tampilkan error dan coba lagi]
    F --> D
    E -- Ya --> G[Opsional: pilih kategori awal]
    G --> H[Dashboard pengguna baru]
    H --> I[Empty state dan CTA pencatatan transaksi]
```

### Prinsip onboarding

- Onboarding harus singkat dan dapat dilewati jika tidak wajib.
- Jangan memaksa pengguna mengisi seluruh data sebelum dapat mencoba aplikasi.
- Jika pengguna belum memiliki wallet, arahkan untuk membuat wallet sebelum mencatat transaksi.
- Kategori default dapat disediakan sistem; pengguna dapat mengelolanya kemudian.
- Dashboard pengguna baru menampilkan empty state yang memberi langkah berikutnya.

### Setup awal yang disarankan

1. Buat wallet pertama, misalnya Tunai atau Rekening Bank.
2. Gunakan kategori default yang disediakan.
3. Arahkan pengguna untuk menambahkan transaksi pertama.
4. Tampilkan ringkasan dashboard setelah data tersedia.

## 7. Dashboard Flow

### 7.1 Dashboard pengguna baru

```mermaid
flowchart TD
    A[Dashboard] --> B{Sudah ada wallet?}
    B -- Tidak --> C[Empty state wallet]
    C --> D[Buat wallet]
    D --> E[Dashboard diperbarui]
    B -- Ya --> F{Sudah ada transaksi?}
    F -- Tidak --> G[Empty state transaksi]
    G --> H[Tambah transaksi]
    H --> I[Dashboard diperbarui]
    F -- Ya --> J[Tampilkan ringkasan keuangan]
```

### 7.2 Dashboard pengguna aktif

1. Pengguna membuka Dashboard.
2. Sistem mengambil ringkasan saldo dan data sesuai periode.
3. UI menampilkan saldo, income, expense, cash flow, grafik, budget, dan transaksi terbaru.
4. Pengguna dapat mengganti periode.
5. Widget yang bergantung pada periode memuat ulang data.
6. Pengguna dapat membuka detail melalui tautan atau CTA pada widget.

### Dashboard states

- **Loading:** skeleton untuk kartu dan grafik.
- **Populated:** ringkasan dan grafik tampil.
- **Empty:** pesan dan CTA untuk mulai mencatat.
- **Partial error:** widget yang gagal menampilkan error sendiri; widget lain tetap dapat digunakan.
- **Full error:** tampilkan opsi coba lagi.

Saldo total harus mengikuti aturan perhitungan pada spesifikasi fitur. Transfer antar-wallet tidak dihitung sebagai pemasukan atau pengeluaran.

## 8. Transaction Management Flow

### 8.1 Tambah pemasukan

```mermaid
flowchart TD
    A[Transactions] --> B[Tambah Transaksi]
    B --> C[Pilih Pemasukan]
    C --> D[Isi deskripsi dan nominal]
    D --> E[Pilih kategori]
    E --> F[Pilih wallet tujuan]
    F --> G[Pilih tanggal dan catatan opsional]
    G --> H[Simpan]
    H --> I{Valid?}
    I -- Tidak --> J[Tampilkan error field]
    J --> D
    I -- Ya --> K[Simpan transaksi]
    K --> L{Berhasil?}
    L -- Tidak --> M[Tampilkan error dan pertahankan input]
    M --> D
    L -- Ya --> N[Perbarui saldo dan ringkasan]
    N --> O[Tampilkan konfirmasi]
```

### 8.2 Tambah pengeluaran

Alurnya sama dengan pemasukan, tetapi pengguna memilih tipe **Pengeluaran** dan wallet sumber.

- Nominal yang dimasukkan adalah nilai positif.
- Tipe transaksi menentukan bahwa nilai mengurangi saldo wallet.
- Kategori harus sesuai tipe transaksi.
- Setelah tersimpan, saldo dan ringkasan pengeluaran diperbarui.

### 8.3 Transfer antar-wallet

```mermaid
flowchart TD
    A[Transactions atau Wallets] --> B[Pilih Transfer]
    B --> C[Pilih wallet sumber]
    C --> D[Pilih wallet tujuan]
    D --> E[Masukkan nominal dan tanggal]
    E --> F[Review transfer]
    F --> G{Data valid?}
    G -- Tidak --> H[Tampilkan validasi]
    H --> C
    G -- Ya --> I[Submit transfer]
    I --> J{Berhasil?}
    J -- Tidak --> K[Tampilkan error]
    K --> F
    J -- Ya --> L[Kurangi saldo sumber]
    L --> M[Tambah saldo tujuan]
    M --> N[Perbarui dashboard dan wallet]
    N --> O[Tampilkan konfirmasi]
```

Validasi transfer:

- Wallet sumber dan tujuan harus berbeda.
- Kedua wallet harus dimiliki pengguna yang sama.
- Nominal harus lebih besar dari nol.
- Saldo sumber tidak wajib mencukupi; transfer yang membuat saldo sumber negatif meminta konfirmasi pengguna lebih dulu (keputusan #7, `BUSINESS_LOGIC.md` §19.1).
- Proses debit dan kredit harus atomik di backend.
- Transfer tidak boleh dihitung sebagai income atau expense pada laporan arus pemasukan/pengeluaran.

### 8.4 Lihat detail transaksi

1. Pengguna memilih transaksi dari daftar.
2. Sistem membuka halaman atau drawer detail.
3. UI menampilkan deskripsi, tipe, nominal, kategori, wallet, tanggal, dan catatan.
4. Pengguna dapat memilih Edit atau Hapus sesuai izin.

### 8.5 Edit transaksi

1. Pengguna membuka detail transaksi.
2. Pengguna memilih Edit.
3. Form terbuka dengan nilai saat ini.
4. Pengguna mengubah field.
5. Sistem memvalidasi dan menyimpan perubahan.
6. Saldo wallet, dashboard, budget, dan laporan terkait dihitung/diperbarui kembali.
7. UI menampilkan hasil operasi.

### 8.6 Hapus transaksi

1. Pengguna memilih Hapus.
2. UI menampilkan konfirmasi yang menyebut transaksi terkait.
3. Pengguna mengonfirmasi.
4. Backend memeriksa kepemilikan dan menghapus/membatalkan transaksi sesuai kebijakan data.
5. Saldo dan ringkasan terkait diperbarui.
6. UI menampilkan konfirmasi atau error.

### 8.7 Search, filter, sort, dan pagination

1. Pengguna membuka daftar transaksi.
2. Pengguna memasukkan kata kunci atau memilih filter.
3. UI mengirim parameter pencarian/filter.
4. Daftar diperbarui.
5. Pengguna dapat mengurutkan atau berpindah halaman.
6. Jika tidak ada hasil, tampilkan empty result state dengan opsi reset filter.

Filter yang direncanakan:

- Rentang tanggal.
- Tipe transaksi.
- Kategori.
- Wallet.
- Kata kunci.

## 9. Wallet Management Flow

### 9.1 Tambah wallet

1. Pengguna membuka Wallets.
2. Pengguna memilih Tambah Wallet.
3. Pengguna mengisi nama, jenis wallet, dan saldo awal jika fitur saldo awal diaktifkan.
4. Pengguna menyimpan.
5. Sistem memvalidasi nama dan nilai saldo.
6. Wallet dibuat dan tampil pada daftar.
7. Ringkasan saldo diperbarui.

Jenis wallet awal dapat mencakup Tunai, Bank, dan E-wallet. Daftar final mengikuti spesifikasi fitur.

### 9.2 Edit wallet

1. Pengguna membuka detail wallet.
2. Pengguna memilih Edit.
3. Form menampilkan data saat ini.
4. Pengguna mengubah informasi yang diizinkan.
5. Sistem menyimpan perubahan.
6. UI memperbarui daftar dan detail wallet.

Perubahan nama atau jenis wallet tidak boleh mengubah riwayat transaksi.

### 9.3 Hapus wallet

1. Pengguna memilih Hapus Wallet.
2. Sistem memeriksa apakah wallet memiliki transaksi atau relasi lain.
3. UI menjelaskan konsekuensi dan aturan penghapusan.
4. Jika penghapusan tidak diperbolehkan, tampilkan alasan dan alternatif yang tersedia.
5. Jika diperbolehkan, minta konfirmasi dan jalankan penghapusan.
6. Perbarui daftar wallet dan ringkasan.

Jangan menghapus data transaksi terkait secara diam-diam.

## 10. Category Management Flow

### 10.1 Tambah kategori

1. Pengguna membuka Categories.
2. Pengguna memilih Tambah Kategori.
3. Pengguna memilih tipe kategori: income atau expense.
4. Pengguna mengisi nama dan memilih ikon/warna jika didukung.
5. Pengguna menyimpan.
6. Sistem memvalidasi dan menyimpan kategori.
7. Kategori tersedia pada form transaksi yang sesuai.

### 10.2 Edit dan hapus kategori

- Edit memperbarui nama, ikon, atau warna tanpa mengubah tipe transaksi historis.
- Sebelum menghapus kategori yang telah digunakan, sistem harus menangani transaksi terkait sesuai aturan produk, misalnya meminta kategori pengganti atau mencegah penghapusan.
- UI harus menjelaskan dampak sebelum pengguna mengonfirmasi.

## 11. Budget Management Flow

### 11.1 Buat budget

```mermaid
flowchart TD
    A[Budgets] --> B[Buat Budget]
    B --> C[Pilih periode]
    C --> D[Pilih kategori expense]
    D --> E[Masukkan limit]
    E --> F[Simpan]
    F --> G{Valid?}
    G -- Tidak --> H[Tampilkan validasi]
    H --> C
    G -- Ya --> I[Simpan budget]
    I --> J[Hitung penggunaan dari transaksi terkait]
    J --> K[Tampilkan progress budget]
```

### 11.2 Pantau budget

1. Pengguna membuka Budgets.
2. Sistem menampilkan budget pada periode aktif.
3. Setiap budget menampilkan limit, jumlah terpakai, sisa, dan persentase.
4. Saat transaksi expense yang sesuai tersimpan, penggunaan budget diperbarui.
5. Jika ambang peringatan tercapai, tampilkan indikator atau notifikasi sesuai pengaturan.

### 11.3 Edit dan hapus budget

- Edit mengubah limit atau periode/kategori sesuai aturan validasi.
- Hapus memerlukan konfirmasi.
- Menghapus budget tidak menghapus transaksi yang sebelumnya dihitung ke dalam budget.

## 12. Savings Goals Flow

### 12.1 Buat savings goal

1. Pengguna membuka Savings Goals.
2. Pengguna memilih Buat Target.
3. Pengguna mengisi nama tujuan, target nominal, dan tenggat jika ada.
4. Pengguna menyimpan.
5. Sistem memvalidasi dan membuat target.
6. Target muncul pada daftar dengan progress awal.

### 12.2 Tambah kontribusi

1. Pengguna membuka detail goal.
2. Pengguna memilih Tambah Kontribusi.
3. Pengguna memasukkan nominal dan tanggal.
4. Jika kontribusi dikaitkan dengan wallet, pengguna memilih wallet sumber.
5. Sistem memvalidasi nominal dan saldo jika kontribusi mengurangi saldo wallet.
6. Backend menyimpan kontribusi secara konsisten.
7. Progress goal dan saldo wallet terkait diperbarui.
8. UI menampilkan hasil.

**Catatan keputusan produk:** apakah kontribusi savings goal otomatis membuat transaksi pengeluaran/transfer atau hanya mencatat progress harus ditetapkan pada business logic. Jangan sampai kontribusi dihitung dua kali sebagai pengeluaran.

### 12.3 Edit dan selesaikan goal

- Pengguna dapat mengubah nama, target, dan tenggat sesuai aturan.
- Goal dapat ditandai selesai jika target tercapai atau pengguna menyelesaikannya secara manual.
- UI menampilkan status selesai dengan jelas.
- Penghapusan goal harus menjelaskan dampaknya terhadap riwayat kontribusi.

## 13. Reports Flow

1. Pengguna membuka Reports.
2. Sistem menampilkan periode default.
3. Pengguna memilih rentang waktu atau filter.
4. Sistem mengambil data income, expense, cash flow, kategori, dan wallet.
5. UI memperbarui kartu ringkasan dan chart.
6. Pengguna dapat membuka detail data bila tersedia.
7. Pengguna memilih export.
8. Sistem menyiapkan file dan menampilkan status berhasil/gagal.

Aturan:

- Transfer dikecualikan dari total income dan expense.
- Filter periode harus diterapkan konsisten pada semua komponen laporan.
- Data kosong harus dibedakan dari nilai nol.
- Export harus mengikuti filter yang sedang aktif.
- Format export yang tersedia mengikuti prioritas fitur.

## 14. Recurring Transactions Flow

Fitur ini merupakan pengembangan lanjutan jika diaktifkan.

1. Pengguna membuka Recurring Transactions.
2. Pengguna memilih Buat Jadwal.
3. Pengguna mengisi detail transaksi.
4. Pengguna menentukan frekuensi dan tanggal mulai.
5. Pengguna menentukan tanggal berakhir jika diperlukan.
6. Pengguna menyimpan jadwal.
7. Sistem menampilkan jadwal aktif.
8. Saat jadwal jatuh tempo, sistem menjalankan proses sesuai kebijakan produk.
9. Pengguna dapat melihat riwayat eksekusi, mengubah, menjeda, atau menghentikan jadwal.

Keputusan produk yang harus ditetapkan:

- Apakah transaksi otomatis dibuat atau menunggu persetujuan pengguna.
- Perilaku ketika wallet tidak memiliki saldo cukup: dialog konfirmasi muncul, dan transaksi tersimpan setelah dikonfirmasi.
- Penanganan tanggal yang tidak tersedia pada bulan tertentu.
- Zona waktu dan waktu eksekusi.

## 15. Notifications Flow

1. Sistem menghasilkan notifikasi berdasarkan event atau aturan.
2. Pengguna melihat indikator notifikasi pada topbar.
3. Pengguna membuka daftar notifikasi.
4. Pengguna memilih notifikasi.
5. UI membuka halaman atau data yang relevan.
6. Notifikasi ditandai telah dibaca sesuai perilaku produk.

Notifikasi dapat mencakup budget threshold, pengingat recurring transaction, atau informasi sistem. Jangan mengirim notifikasi yang tidak diaktifkan atau tidak relevan dengan preferensi pengguna.

## 16. Profile & Settings Flow

### Profile

1. Pengguna membuka menu avatar.
2. Pengguna memilih Profile.
3. Pengguna melihat informasi akun.
4. Pengguna memilih Edit Profile.
5. Pengguna memperbarui informasi.
6. Sistem memvalidasi dan menyimpan.
7. UI menampilkan konfirmasi.

### Settings

Pengguna dapat mengelola pengaturan yang tersedia, misalnya:

- Preferensi tampilan.
- Preferensi notifikasi.
- Preferensi bahasa jika tersedia.
- Pengaturan keamanan.

Setiap perubahan harus memiliki feedback dan disimpan sesuai kebijakan backend.

## 17. Global Error & Recovery Flow

```mermaid
flowchart TD
    A[Pengguna melakukan aksi] --> B[UI mengirim request]
    B --> C{Request berhasil?}
    C -- Ya --> D[Perbarui UI]
    D --> E[Tampilkan feedback]
    C -- Tidak --> F{Jenis kegagalan}
    F --> G[Validasi]
    F --> H[Unauthorized]
    F --> I[Not Found]
    F --> J[Server / Network]
    G --> K[Tampilkan error pada field]
    H --> L[Pulihkan sesi atau arahkan login]
    I --> M[Tampilkan data tidak ditemukan]
    J --> N[Tampilkan pesan dan tombol coba lagi]
```

### Aturan error handling

- Gunakan bahasa yang mudah dimengerti.
- Jangan menampilkan stack trace atau detail internal server.
- Jangan menghapus input form saat request gagal, kecuali ada alasan keamanan.
- Sediakan tombol coba lagi untuk kegagalan sementara.
- Untuk error validasi, tunjukkan field yang perlu diperbaiki.
- Untuk unauthorized, jalankan alur sesi yang aman.
- Untuk data yang tidak ditemukan, sediakan navigasi kembali yang jelas.

## 18. Empty State & First Action Mapping

| Halaman | Kondisi kosong | CTA utama | Asset |
|---|---|---|---|
| Dashboard | Belum ada data | Tambah transaksi / Buat wallet | `welcome-illustration` atau ilustrasi dashboard |
| Transactions | Belum ada transaksi | Tambah transaksi | `empty-transactions` |
| Wallets | Belum ada wallet | Tambah wallet | Ilustrasi wallet yang tersedia |
| Budgets | Belum ada budget | Buat budget | `empty-budgets` |
| Savings Goals | Belum ada target | Buat target | `savings-goals-illustration` |
| Reports | Belum cukup data | Tambah transaksi | `financial-reports` |
| Notifications | Belum ada notifikasi | Tidak perlu CTA wajib | `notification-illustration` |

Asset yang tercantum merupakan rekomendasi pemetaan. Developer perlu menyesuaikannya dengan file aktual dan guideline asset.

## 19. Core User Journeys — MVP

Prioritaskan perjalanan berikut untuk rilis MVP:

| ID | Journey | Hasil yang diharapkan | Prioritas |
|---|---|---|---|
| UF-01 | Registrasi akun | Akun berhasil dibuat | P0 |
| UF-02 | Login dan logout | Sesi pengguna terkelola | P0 |
| UF-03 | Setup wallet pertama | Pengguna memiliki wallet | P0 |
| UF-04 | Tambah pemasukan | Saldo wallet bertambah | P0 |
| UF-05 | Tambah pengeluaran | Saldo wallet berkurang | P0 |
| UF-06 | Transfer antar-wallet | Saldo sumber dan tujuan berubah dengan benar | P0 |
| UF-07 | Lihat dashboard | Ringkasan keuangan tampil akurat | P0 |
| UF-08 | Cari dan filter transaksi | Data sesuai filter tampil | P0 |
| UF-09 | Kelola kategori | Kategori dapat dikelola | P0 |
| UF-10 | Kelola budget | Penggunaan anggaran terpantau | P0 |
| UF-11 | Lihat laporan | Ringkasan dan grafik sesuai periode | P0 |
| UF-12 | Export laporan/transaksi | File dapat diunduh | P1 |
| UF-13 | Kelola savings goals | Target dan progress tercatat | P1 |
| UF-14 | Recurring transactions | Jadwal transaksi dikelola | P1 |
| UF-15 | Notifications | Pengguna melihat notifikasi relevan | P1 |

Prioritas akhir mengikuti ruang lingkup release pada `FINTRACK_FEATURES.md`.

## 20. Acceptance Criteria Umum

Sebuah user flow dinyatakan selesai apabila:

1. Pengguna dapat memulai dan menyelesaikan alur tanpa langkah yang membingungkan.
2. Semua input wajib memiliki validasi.
3. Setiap request memiliki loading dan hasil yang jelas.
4. Kegagalan tidak menyebabkan data atau input hilang secara tidak perlu.
5. Aksi yang mengubah atau menghapus data memiliki feedback yang tepat.
6. Data yang ditampilkan sesuai dengan pengguna yang login.
7. Perubahan transaksi memperbarui saldo dan ringkasan terkait secara konsisten.
8. Transfer tidak dihitung sebagai income atau expense.
9. Alur dapat digunakan pada desktop dan mobile.
10. Empty, loading, error, dan success state telah diuji.

## 21. QA Test Scenarios

| ID | Skenario | Langkah ringkas | Hasil yang diharapkan |
|---|---|---|---|
| QA-UF-01 | Registrasi valid | Isi data valid dan submit | Akun dibuat |
| QA-UF-02 | Registrasi invalid | Isi email/password tidak valid | Error ditampilkan |
| QA-UF-03 | Login invalid | Masukkan kredensial salah | Login ditolak dengan pesan aman |
| QA-UF-04 | Route privat | Buka dashboard tanpa sesi | Diarahkan ke autentikasi |
| QA-UF-05 | Wallet pertama | Buat wallet | Wallet muncul pada daftar |
| QA-UF-06 | Pemasukan | Simpan income | Saldo wallet bertambah |
| QA-UF-07 | Pengeluaran | Simpan expense | Saldo wallet berkurang |
| QA-UF-08 | Transfer | Pindahkan saldo antar-wallet | Sumber berkurang, tujuan bertambah |
| QA-UF-09 | Transfer reporting | Periksa laporan income/expense | Transfer tidak masuk total income/expense |
| QA-UF-10 | Edit transaksi | Ubah nominal transaksi | Saldo dan ringkasan dihitung ulang |
| QA-UF-11 | Hapus transaksi | Hapus transaksi dengan konfirmasi | Data dan saldo terkait diperbarui |
| QA-UF-12 | Filter transaksi | Terapkan filter tanggal/kategori | Hasil sesuai filter |
| QA-UF-13 | Budget | Tambah expense pada kategori teranggarkan | Progress budget diperbarui |
| QA-UF-14 | Isolasi data | User A mencoba mengakses data User B | Akses ditolak |
| QA-UF-15 | Network error | Simulasikan request gagal | Error dan opsi pemulihan tampil |

## 22. Open Product Decisions

Seluruh keputusan terbuka proyek ini dikonsolidasikan ke satu tabel di `05_DATABASE/BUSINESS_LOGIC.md` §19, lengkap dengan tahap roadmap yang diblokir dan rekomendasi default. Jangan menambah daftar keputusan terbuka di dokumen ini — tambahkan ke tabel tersebut.

---

## 23. Dokumen Terkait

- `FINTRACK_FEATURES.md`
- `FINTRACK_ASSET_NAMING_GUIDELINE.md`
- `UI_UX_GUIDELINES.md`
- `DATABASE_DESIGN.md` — dokumen lanjutan.
- `BUSINESS_LOGIC.md` — dokumen lanjutan.
- `API_DOCUMENTATION.md` — dokumen lanjutan.

**Catatan implementasi:** diagram dalam dokumen ini menggambarkan alur konseptual. Detail endpoint, skema database, validasi backend, dan kebijakan keamanan harus diselaraskan dengan dokumen teknis sebelum coding.
