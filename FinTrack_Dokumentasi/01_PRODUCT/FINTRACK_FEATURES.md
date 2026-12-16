# FinTrack --- Feature Specification

> **Dokumen:** `FEATURES.md`\
> **Produk:** FinTrack -- Personal Finance Tracker\
> **Versi dokumen:** 1.0\
> **Status:** Draft spesifikasi fitur\
> **Target:** Web application, full-stack, intermediate\
> **Bahasa antarmuka awal:** Bahasa Indonesia\
> **Mata uang default:** IDR (Rupiah)

------------------------------------------------------------------------

## 1. Ringkasan Produk

FinTrack adalah aplikasi web untuk membantu pengguna mengelola keuangan
pribadi. Pengguna dapat mencatat pemasukan dan pengeluaran, mengelola
beberapa dompet, membuat anggaran, memantau target tabungan, serta
melihat laporan keuangan dalam satu dashboard.

### 1.1 Tujuan

-   Memudahkan pencatatan transaksi keuangan pribadi.
-   Memberikan gambaran saldo dan arus kas secara cepat.
-   Membantu pengguna mengontrol pengeluaran melalui anggaran.
-   Menyediakan laporan berdasarkan periode, dompet, dan kategori.
-   Menyediakan fondasi aplikasi full-stack yang aman, teruji, dan mudah
    dikembangkan.

### 1.2 Target pengguna

Individu yang ingin mencatat pemasukan, pengeluaran, saldo beberapa
dompet, dan rencana keuangan pribadi.

### 1.3 Batasan produk versi 1.0

-   Aplikasi digunakan untuk pengelolaan keuangan pribadi, bukan
    akuntansi perusahaan.
-   Tidak terhubung langsung ke rekening bank atau penyedia pembayaran.
-   Tidak memproses pembayaran.
-   Mata uang utama versi 1.0 adalah IDR.
-   Setiap pengguna hanya dapat mengakses data miliknya sendiri.
-   Transfer antar-wallet tidak dihitung sebagai pemasukan atau
    pengeluaran.
-   Aplikasi tidak memberikan rekomendasi investasi.

------------------------------------------------------------------------

## 2. Navigasi dan Struktur Menu

  ---------------------------------------------------------------------------
  Menu                    Route                       Keterangan
  ----------------------- --------------------------- -----------------------
  Dashboard               `/dashboard`                Ringkasan kondisi
                                                      keuangan

  Transactions            `/transactions`             Daftar dan pengelolaan
                                                      transaksi

  Wallets                 `/wallets`                  Pengelolaan dompet

  Categories              `/categories`               Kategori pemasukan dan
                                                      pengeluaran

  Budgets                 `/budgets`                  Anggaran bulanan

  Savings Goals           `/savings-goals`            Target tabungan

  Recurring Transactions  `/recurring-transactions`   Transaksi terjadwal

  Reports                 `/reports`                  Laporan dan analitik

  Notifications           `/notifications`            Pemberitahuan pengguna

  Profile                 `/settings/profile`         Profil pengguna

  Preferences             `/settings/preferences`     Preferensi aplikasi

  Security                `/settings/security`        Pengaturan keamanan
  ---------------------------------------------------------------------------

------------------------------------------------------------------------

## 3. Spesifikasi Fitur

Prioritas fitur:

-   **P0 --- Wajib:** harus tersedia untuk rilis MVP 1.0.
-   **P1 --- Penting:** ditargetkan setelah fitur inti stabil.
-   **P2 --- Pengembangan:** fitur lanjutan setelah rilis awal.

### 3.1 Authentication & Authorization

**Prioritas:** P0

#### Fitur

-   Registrasi menggunakan nama, email, dan password.
-   Login menggunakan email dan password.
-   Logout.
-   Mendapatkan profil pengguna yang sedang login.
-   Refresh session/token.
-   Proteksi halaman dan endpoint privat.
-   Hash password sebelum disimpan.
-   Pembatasan akses data berdasarkan pengguna.

#### Aturan

-   Email harus unik dan memiliki format valid.
-   Password harus memenuhi kebijakan minimum keamanan.
-   Password tidak boleh dikembalikan dalam response API.
-   Endpoint privat wajib memverifikasi identitas pengguna.
-   `userId` untuk operasi data harus berasal dari identitas
    terautentikasi, bukan dipercaya dari request body.
-   Refresh token disimpan secara aman; jangan menyimpan token mentah di
    database.
-   Logout harus mencabut atau menginvalidasi refresh token yang aktif.

#### Acceptance criteria

-   Pengguna dapat membuat akun dengan data valid.
-   Email yang sudah terdaftar ditolak.
-   Pengguna dapat login dengan kredensial benar.
-   Kredensial salah menghasilkan pesan error yang aman.
-   Pengguna yang belum login tidak dapat mengakses halaman privat.
-   Pengguna A tidak dapat membaca atau mengubah data pengguna B.

### 3.2 Dashboard

**Prioritas:** P0

#### Komponen

-   Total balance seluruh wallet.
-   Total income pada periode terpilih.
-   Total expense pada periode terpilih.
-   Net cash flow.
-   Grafik pemasukan dan pengeluaran.
-   Ringkasan pengeluaran per kategori.
-   Ringkasan anggaran.
-   Daftar transaksi terbaru.
-   Filter bulan dan tahun.
-   Empty state untuk pengguna baru.

#### Aturan perhitungan

-   `Total Income` = jumlah transaksi bertipe `INCOME` pada periode
    terpilih.
-   `Total Expense` = jumlah transaksi bertipe `EXPENSE` pada periode
    terpilih.
-   `Net Cash Flow` = `Total Income - Total Expense`.
-   Transfer antar-wallet tidak dimasukkan ke income atau expense.
-   Total balance = jumlah saldo seluruh wallet milik pengguna.

#### Acceptance criteria

-   Ringkasan berubah sesuai periode yang dipilih.
-   Data dashboard hanya berasal dari pengguna yang login.
-   Grafik dan kartu ringkasan menggunakan rentang tanggal yang sama.
-   Kondisi tanpa transaksi ditampilkan dengan empty state, bukan error.

### 3.3 Transaction Management

**Prioritas:** P0

#### Jenis transaksi

-   `INCOME` --- pemasukan.
-   `EXPENSE` --- pengeluaran.
-   `TRANSFER` --- pemindahan saldo antar-wallet.

#### Data transaksi

-   Tanggal transaksi.
-   Jenis transaksi.
-   Nominal.
-   Wallet.
-   Kategori untuk income/expense.
-   Deskripsi atau catatan.
-   Waktu pembuatan dan perubahan.

#### Fitur

-   Melihat daftar transaksi.
-   Menambahkan transaksi.
-   Melihat detail transaksi.
-   Mengedit transaksi.
-   Menghapus transaksi.
-   Mencari transaksi berdasarkan deskripsi.
-   Filter berdasarkan jenis, kategori, wallet, dan rentang tanggal.
-   Sorting berdasarkan tanggal dan nominal.
-   Pagination.
-   Menampilkan badge jenis transaksi.

#### Aturan validasi

-   Nominal wajib lebih besar dari nol.
-   Wallet wajib dimiliki pengguna aktif.
-   Kategori harus dapat diakses pengguna dan jenisnya harus sesuai
    dengan jenis transaksi.
-   Kategori tidak wajib untuk transfer.
-   Transaksi hanya dapat diubah atau dihapus oleh pemiliknya.
-   Tanggal transaksi harus valid.
-   Semua perubahan transaksi harus tercermin pada saldo, dashboard,
    anggaran, dan laporan.

#### Aturan transfer

-   Transfer wajib memiliki wallet asal dan wallet tujuan yang berbeda.
-   Kedua wallet harus dimiliki pengguna yang sama.
-   Transfer mengurangi saldo wallet asal dan menambah saldo wallet
    tujuan.
-   Transfer tidak mengubah total kekayaan pengguna.
-   Transfer tidak dihitung sebagai income atau expense.
-   Pembuatan transfer harus atomik dalam satu database transaction.

#### Acceptance criteria

-   Pengguna dapat membuat, membaca, mengubah, dan menghapus transaksi
    miliknya.
-   Filter dapat digunakan bersamaan secara konsisten.
-   Transaksi milik pengguna lain tidak dapat diakses melalui ID.
-   Transfer memperbarui kedua saldo dengan benar.
-   Penghapusan atau perubahan transaksi memperbarui ringkasan terkait.

### 3.4 Wallet Management

**Prioritas:** P0

#### Fitur

-   Membuat wallet.
-   Mengubah nama dan informasi wallet.
-   Melihat daftar wallet.
-   Melihat saldo masing-masing wallet.
-   Melihat riwayat transaksi per wallet.
-   Mengarsipkan atau menonaktifkan wallet.
-   Menghapus wallet jika tidak memiliki transaksi terkait.

#### Jenis wallet contoh

-   Tunai.
-   Rekening bank.
-   E-wallet.
-   Tabungan.

#### Data wallet

-   Nama wallet.
-   Jenis wallet.
-   Saldo awal.
-   Mata uang.
-   Status aktif/arsip.

#### Aturan

-   Wallet dimiliki oleh satu pengguna.
-   Saldo berjalan dihitung dari saldo awal dan transaksi terkait.
-   Wallet yang memiliki riwayat transaksi sebaiknya diarsipkan, bukan
    dihapus.
-   Versi 1.0 menggunakan IDR sebagai mata uang utama.

### 3.5 Category Management

**Prioritas:** P0

#### Fitur

-   Melihat kategori.
-   Menambah kategori khusus pengguna.
-   Mengubah kategori.
-   Mengarsipkan kategori.
-   Memilih ikon dan warna kategori.
-   Memisahkan kategori income dan expense.
-   Menyediakan kategori bawaan.

#### Contoh kategori income

-   Gaji.
-   Bonus.
-   Freelance.
-   Hadiah.
-   Pendapatan lainnya.

#### Contoh kategori expense

-   Makanan.
-   Transportasi.
-   Belanja.
-   Tagihan.
-   Kesehatan.
-   Pendidikan.
-   Hiburan.
-   Rumah tangga.

#### Aturan

-   Jenis kategori hanya `INCOME` atau `EXPENSE`.
-   Kategori sistem dapat digunakan semua pengguna tetapi tidak dapat
    diubah oleh pengguna.
-   Kategori khusus hanya dapat dikelola pemiliknya.
-   Kategori yang sudah dipakai transaksi tidak boleh dihapus permanen;
    gunakan arsip/nonaktif.
-   Kategori harus sesuai dengan tipe transaksi.

### 3.6 Budget Management

**Prioritas:** P0

#### Fitur

-   Membuat anggaran bulanan.
-   Mengatur anggaran per kategori expense.
-   Mengubah nominal anggaran.
-   Melihat penggunaan anggaran.
-   Melihat sisa anggaran.
-   Melihat riwayat anggaran.
-   Filter periode.

#### Data anggaran

-   Kategori.
-   Periode bulan dan tahun.
-   Nominal batas anggaran.
-   Waktu pembuatan dan perubahan.

#### Rumus

`Budget Usage (%) = (Actual Expense / Budget Amount) × 100`

`Remaining Budget = Budget Amount - Actual Expense`

#### Indikator

  Penggunaan                Status
  ------------------------- -------------------
  Di bawah 70%              Aman
  70% sampai di bawah 90%   Mendekati batas
  90% sampai 100%           Hampir habis
  Di atas 100%              Melebihi anggaran

#### Aturan

-   Anggaran hanya berlaku untuk kategori expense.
-   Pengeluaran dihitung berdasarkan kategori dan periode anggaran.
-   Transaksi income dan transfer tidak dihitung.
-   Kombinasi pengguna, kategori, bulan, dan tahun harus unik.
-   Nilai sisa anggaran boleh negatif jika pengeluaran melampaui batas.

### 3.7 Financial Reports

**Prioritas:** P0

#### Jenis laporan

-   Ringkasan bulanan.
-   Ringkasan tahunan.
-   Laporan income.
-   Laporan expense.
-   Pengeluaran per kategori.
-   Arus kas.
-   Performa anggaran.
-   Ringkasan per wallet.

#### Fitur

-   Filter tanggal mulai dan akhir.
-   Filter wallet.
-   Filter kategori.
-   Grafik income vs expense.
-   Grafik tren bulanan.
-   Grafik distribusi expense per kategori.
-   Export CSV.

#### Aturan

-   Semua laporan hanya menghitung data pengguna aktif.
-   Transfer tidak dihitung sebagai income/expense.
-   Filter tanggal menggunakan batas periode yang konsisten.
-   Nilai laporan harus konsisten dengan daftar transaksi dan dashboard.

### 3.8 Savings Goals

**Prioritas:** P1

#### Fitur

-   Membuat target tabungan.
-   Mengubah target.
-   Menambahkan kontribusi.
-   Melihat progres.
-   Melihat riwayat kontribusi.
-   Menentukan tanggal target.
-   Menandai target selesai atau dibatalkan.

#### Data

-   Nama target.
-   Nominal target.
-   Nominal terkumpul.
-   Tanggal target.
-   Status.
-   Catatan.

#### Aturan

-   Nominal target harus lebih besar dari nol.
-   Kontribusi harus lebih besar dari nol.
-   Total kontribusi tidak boleh negatif.
-   Progres dihitung dari total kontribusi dibanding nominal target.
-   Kontribusi tabungan harus dibedakan dari expense biasa agar tidak
    terjadi penghitungan ganda. Jika kontribusi berasal dari wallet,
    implementasikan sebagai perpindahan dana atau pencatatan alokasi
    yang konsisten.

### 3.9 Recurring Transactions

**Prioritas:** P1

#### Fitur

-   Membuat jadwal transaksi berulang.
-   Mengatur frekuensi harian, mingguan, bulanan, atau tahunan.
-   Menentukan tanggal mulai dan akhir.
-   Mengaktifkan atau menonaktifkan jadwal.
-   Melihat riwayat transaksi yang dihasilkan.
-   Mengubah atau membatalkan jadwal.

#### Aturan

-   Jadwal harus memiliki frekuensi dan tanggal eksekusi berikutnya.
-   Sistem harus mencegah transaksi ganda untuk satu jadwal dan satu
    tanggal eksekusi.
-   Eksekusi otomatis membutuhkan scheduler/worker di backend.
-   Kegagalan eksekusi harus dicatat agar dapat ditinjau atau dicoba
    ulang.
-   Zona waktu jadwal harus ditentukan secara eksplisit.

### 3.10 Notifications & Reminders

**Prioritas:** P1

#### Jenis notifikasi

-   Anggaran mendekati batas.
-   Anggaran terlampaui.
-   Jadwal transaksi berhasil dibuat.
-   Target tabungan tercapai.
-   Pengingat tagihan atau transaksi terjadwal.

#### Fitur

-   Daftar notifikasi.
-   Tandai sudah dibaca.
-   Tandai semua sudah dibaca.
-   Hapus notifikasi.
-   Preferensi jenis notifikasi.

#### Aturan

-   Notifikasi hanya dapat dilihat pemiliknya.
-   Notifikasi yang sama tidak boleh dibuat berulang tanpa alasan.
-   Email notification bersifat opsional dan dapat ditambahkan setelah
    notifikasi dalam aplikasi stabil.

### 3.11 Profile & Settings

**Prioritas:** P0 untuk profil dasar; P1 untuk preferensi lanjutan.

#### Fitur profil

-   Melihat profil.
-   Mengubah nama.
-   Mengubah email dengan verifikasi jika fitur verifikasi tersedia.
-   Mengubah password.
-   Menghapus akun dengan konfirmasi.

#### Preferensi

-   Tema terang/gelap.
-   Format tanggal.
-   Zona waktu.
-   Mata uang tampilan.
-   Preferensi notifikasi.

#### Aturan

-   Perubahan password harus memverifikasi password lama atau
    menggunakan alur reset yang aman.
-   Penghapusan akun harus meminta konfirmasi eksplisit.
-   Penghapusan akun harus memiliki kebijakan penghapusan atau
    anonimisasi data yang jelas.

### 3.12 Import & Export

**Prioritas:** Export CSV P0; Import CSV P1.

#### Export

-   Export daftar transaksi ke CSV.
-   Mengikuti filter periode, wallet, kategori, dan jenis transaksi.
-   Nama file memuat periode export.
-   Data export hanya milik pengguna aktif.

#### Import

-   Upload file CSV.
-   Preview data sebelum disimpan.
-   Validasi kolom dan format tanggal.
-   Validasi nominal.
-   Pemetaan kategori dan wallet.
-   Menampilkan baris yang gagal.
-   Mencegah duplikasi berdasarkan aturan import yang disepakati.

#### Aturan

-   Batasi ukuran file dan tipe file.
-   Jangan langsung menyimpan data sebelum validasi dan preview selesai.
-   Tampilkan ringkasan jumlah baris berhasil dan gagal.
-   Import harus memiliki mekanisme rollback atau hasil parsial yang
    terdokumentasi.

------------------------------------------------------------------------

## 4. Aturan Bisnis Global

### 4.1 Perhitungan saldo wallet

`Wallet Balance = Initial Balance + Total Income - Total Expense + Transfer In - Transfer Out`

Semua transaksi harus dihitung berdasarkan wallet yang terkait dan
status transaksi yang valid.

### 4.2 Total saldo pengguna

`Total Balance = Sum of all active wallet balances`

Untuk versi 1.0, semua wallet menggunakan mata uang IDR sehingga
penjumlahan dapat dilakukan langsung.

### 4.3 Arus kas

`Net Cash Flow = Total Income - Total Expense`

Transfer antar-wallet tidak memengaruhi net cash flow.

### 4.4 Presisi uang

-   Gunakan tipe `DECIMAL`/`NUMERIC` di database, bukan floating point.
-   Jangan menggunakan operasi floating point JavaScript untuk
    perhitungan uang tanpa strategi presisi.
-   API dapat mengirim nominal sebagai string desimal agar presisi
    terjaga.
-   Tetapkan aturan pembulatan dan format tampilan Rupiah secara
    konsisten.

### 4.5 Kepemilikan data

Setiap query untuk transaksi, wallet, kategori, anggaran, target
tabungan, dan notifikasi harus menerapkan filter kepemilikan pengguna.
Validasi kepemilikan harus dilakukan di backend.

### 4.6 Tanggal dan zona waktu

-   Simpan waktu audit dalam UTC.
-   Simpan tanggal transaksi sebagai tipe tanggal jika hanya
    merepresentasikan tanggal kalender.
-   Gunakan zona waktu pengguna untuk penjadwalan dan tampilan.
-   Definisikan batas awal dan akhir periode secara konsisten.

------------------------------------------------------------------------

## 5. Hak Akses Pengguna

Versi 1.0 menggunakan model single-user workspace: setiap pengguna hanya
mengelola data pribadinya.

  Aksi                            Pengguna terautentikasi   Pengguna lain
  ----------------------------- ------------------------- ---------------
  Melihat dashboard sendiri                            Ya           Tidak
  Mengelola transaksi sendiri                          Ya           Tidak
  Mengelola wallet sendiri                             Ya           Tidak
  Mengelola kategori sendiri                           Ya           Tidak
  Mengelola anggaran sendiri                           Ya           Tidak
  Melihat laporan sendiri                              Ya           Tidak
  Mengelola profil sendiri                             Ya           Tidak

Tidak diperlukan role admin bisnis untuk MVP. Endpoint administrasi
internal, jika kelak dibuat, harus dipisahkan dari endpoint pengguna.

------------------------------------------------------------------------

## 6. Kebutuhan Non-Fungsional

### 6.1 Security

-   Password di-hash menggunakan algoritma yang sesuai seperti Argon2id
    atau bcrypt dengan konfigurasi aman.
-   Access token berumur pendek.
-   Refresh token dikelola dan dapat dicabut.
-   Cookie refresh token menggunakan `HttpOnly`, `Secure` pada HTTPS,
    dan `SameSite` yang sesuai.
-   Terapkan rate limiting pada endpoint sensitif.
-   Validasi semua input di backend.
-   Terapkan CORS dengan origin yang diizinkan.
-   Jangan mengirim stack trace atau detail internal kepada pengguna.
-   Simpan secret hanya melalui environment variables.

### 6.2 Performance

-   Gunakan pagination untuk daftar transaksi.
-   Tambahkan index pada kolom yang sering difilter.
-   Hindari query berulang yang tidak diperlukan.
-   Gunakan agregasi database untuk laporan dengan data besar.
-   Tetapkan batas ukuran response dan file upload.

### 6.3 Reliability

-   Gunakan database transaction untuk operasi multi-langkah seperti
    transfer.
-   Terapkan foreign key dan constraint database.
-   Sediakan migration yang dapat dilacak.
-   Catat error aplikasi tanpa menyimpan password, token, atau data
    sensitif.
-   Sediakan backup database sesuai lingkungan deployment.

### 6.4 Accessibility & Usability

-   Form memiliki label dan pesan validasi.
-   Komponen dapat digunakan dengan keyboard.
-   Kontras warna memadai.
-   Status tidak hanya dibedakan melalui warna.
-   Layout responsif untuk desktop, tablet, dan ponsel.
-   Sediakan loading, empty, success, dan error state.

------------------------------------------------------------------------

## 7. Ringkasan Prioritas Rilis

  Modul                     MVP 1.0   Versi 1.1   Versi 2.0
  ------------------------ --------- ----------- -----------
  Authentication              Ya                 
  Dashboard                   Ya                 
  Transactions                Ya                 
  Wallets                     Ya                 
  Categories                  Ya                 
  Budgets                     Ya                 
  Reports                     Ya                 
  CSV Export                  Ya                 
  Savings Goals                          Ya      
  Recurring Transactions                 Ya      
  Notifications                          Ya      
  CSV Import                             Ya      
  PDF/Excel Export                       Ya      
  Debt Management                                    Ya
  Multi-currency                                     Ya
  Advanced Analytics                                 Ya
  Email Notifications                                Ya

------------------------------------------------------------------------

## 8. Halaman dan Komponen UI

  -----------------------------------------------------------------------
  Halaman                             Komponen utama
  ----------------------------------- -----------------------------------
  Login                               Email input, password input,
                                      submit, error state

  Register                            Name, email, password, confirmation

  Dashboard                           Summary cards, cash flow chart,
                                      category chart, recent transactions

  Transactions                        Search, filters, table/list,
                                      pagination, create/edit form

  Wallets                             Wallet cards, balance, transaction
                                      history, wallet form

  Categories                          Category list, type filter,
                                      icon/color selector, category form

  Budgets                             Period selector, budget cards,
                                      progress, remaining amount

  Savings Goals                       Goal cards, progress, contribution
                                      form

  Recurring Transactions              Schedule list, frequency, next
                                      execution, status

  Reports                             Date filters, charts, summary,
                                      export

  Notifications                       Notification list, read status

  Profile                             Profile form

  Preferences                         Theme, timezone, date and currency
                                      format

  Security                            Change password, session/logout
                                      controls
  -----------------------------------------------------------------------

### UI state wajib

Setiap halaman data harus memiliki:

-   Loading state.
-   Empty state.
-   Error state.
-   Success feedback.
-   Form validation.
-   Confirmation dialog untuk tindakan destruktif.
-   Responsive layout.

------------------------------------------------------------------------

## 9. Definition of Done

Sebuah fitur dianggap selesai jika:

1.  UI sesuai spesifikasi dan responsif.
2.  Backend endpoint tersedia dan terdokumentasi.
3.  Validasi frontend dan backend diterapkan.
4.  Otorisasi kepemilikan data diterapkan.
5.  Loading, empty, error, dan success state tersedia.
6.  Unit test untuk business logic tersedia.
7.  Integration test untuk endpoint penting tersedia.
8.  Tidak ada error kritis pada alur utama.
9.  Dokumentasi penggunaan atau perubahan diperbarui.

------------------------------------------------------------------------

## 10. MVP Acceptance Checklist

-   [ ] Pengguna dapat register, login, dan logout.
-   [ ] Endpoint privat terlindungi.
-   [ ] Pengguna dapat membuat dan mengelola wallet.
-   [ ] Pengguna dapat mengelola kategori.
-   [ ] Pengguna dapat membuat, mengubah, melihat, dan menghapus income.
-   [ ] Pengguna dapat membuat, mengubah, melihat, dan menghapus
    expense.
-   [ ] Pengguna dapat melakukan transfer antar-wallet.
-   [ ] Saldo wallet dihitung dengan benar.
-   [ ] Transfer tidak masuk ke laporan income/expense.
-   [ ] Dashboard menampilkan ringkasan sesuai periode.
-   [ ] Pengguna dapat membuat anggaran bulanan.
-   [ ] Penggunaan anggaran dihitung dengan benar.
-   [ ] Laporan bulanan dan kategori tersedia.
-   [ ] Export CSV berfungsi.
-   [ ] Data antar pengguna terisolasi.
-   [ ] Dokumentasi API tersedia.
-   [ ] Test untuk business logic dan endpoint utama tersedia.
-   [ ] Aplikasi dapat dijalankan secara lokal menggunakan panduan
    README.

------------------------------------------------------------------------

## 11. Di Luar Cakupan MVP

Untuk menjaga proyek tetap realistis pada level intermediate, fitur
berikut tidak wajib untuk rilis 1.0:

-   Integrasi open banking atau rekening bank.
-   Pembayaran dan transfer uang sungguhan.
-   Sinkronisasi otomatis dengan bank atau e-wallet.
-   OCR struk belanja.
-   AI financial advisor.
-   Prediksi investasi atau rekomendasi saham.
-   Aplikasi native Android/iOS.
-   Kolaborasi keluarga atau multi-user workspace.
-   Multi-currency dengan konversi kurs otomatis.

Fitur tersebut dapat dipertimbangkan setelah MVP stabil dan kebutuhan
produk sudah tervalidasi.

------------------------------------------------------------------------

## 12. Catatan Implementasi untuk Developer

Urutan implementasi yang disarankan:

1.  Setup monorepo, environment, database, dan migration.
2.  Implementasi authentication dan user ownership.
3.  Implementasi wallet dan category.
4.  Implementasi income, expense, dan transfer.
5.  Implementasi perhitungan saldo dan unit test.
6.  Implementasi dashboard.
7.  Implementasi budget.
8.  Implementasi reports dan CSV export.
9.  Implementasi UI states dan responsive layout.
10. Integration test, E2E test, dokumentasi, dan deployment.

**Prinsip utama:** selesaikan alur data dan business logic terlebih
dahulu, kemudian integrasikan UI secara bertahap. Jangan menghitung
saldo secara terpisah dengan rumus berbeda di frontend dan backend;
backend harus menjadi sumber data utama.

------------------------------------------------------------------------

**Akhir dokumen --- FinTrack Feature Specification v1.0**
