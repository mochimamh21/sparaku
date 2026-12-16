# FinTrack — Changelog

Semua perubahan penting pada aplikasi dan dokumentasi dicatat di sini. Format mengikuti prinsip Keep a Changelog; versi rilis dapat menggunakan Semantic Versioning.

## [Unreleased]

### Added
- Baseline acceptance criteria MVP.
- Diagram ERD inti MVP.
- Kontrak konseptual Server Actions dan query.
- Matriks otorisasi.
- Baseline test cases.
- Persyaratan non-functional.
- Panduan backup dan recovery.

### Changed
- Keputusan terbuka proyek dikonsolidasikan menjadi satu tabel di `BUSINESS_LOGIC.md` §19, dikelompokkan per tahap roadmap yang diblokir dan dilengkapi rekomendasi default. Daftar duplikat di `USER_FLOW.md` §22, `DATABASE_DESIGN.md` §13, dan `PROJECT_ROADMAP_AND_TASK_BREAKDOWN.md` §9 diganti penunjuk ke tabel tersebut. Sebelumnya empat daftar terpisah tidak saling menunjuk dan sembilan keputusan hanya tercatat di satu dokumen.
- Tiga pertanyaan yang ternyata sudah dijawab di dokumen lain ditutup: mata uang IDR-only sepanjang MVP, mekanisme password recovery (alur Supabase Auth), dan pengisian saldo awal saat membuat wallet.
- Dicatat bahwa kode error `INSUFFICIENT_BALANCE` belum ditegakkan di lapisan mana pun — urutan operasi server wajib, aturan validasi transaksi, dan constraint database semuanya belum memuat pengecekan kecukupan saldo (`BUSINESS_LOGIC.md` §19.7).
- Empat keputusan Tahap 1 diambil dan dicatat di `BUSINESS_LOGIC.md` §19.1: (1) penghapusan transaksi memakai **soft delete**; (2) timezone bisnis **`Asia/Jakarta`**; (3) income dan expense **boleh tanpa kategori**; (6) **tidak ada penyembunyian kategori sistem** pada MVP. Dua keputusan Tahap 1 masih terbuka dan dipisahkan ke §19.2 (#5 budget per kategori, #7 saldo negatif).
- Dua pertanyaan lagi ditutup karena ternyata sudah dijawab DDL dan dipindahkan ke `BUSINESS_LOGIC.md` §19.6: periode budget hanya bulanan (`check (period in ('MONTHLY'))`) dan saldo awal tidak boleh negatif (`check (opening_balance >= 0)`).
- `DATABASE_DESIGN.md` §3 dikoreksi: konvensi di sana sebelumnya menyatakan soft delete tidak digunakan pada MVP, bertentangan dengan keputusan #1. Kolom `deleted_at timestamptz` ditambahkan pada spesifikasi dan DDL `transactions`; view saldo, agregasi dashboard, dan ketiga index daftar transaksi kini menyaring `deleted_at is null`.
- Diperbaiki bug tanggal transaksi: `transaction_date` memakai `default current_date`, yang dihitung dengan timezone server (UTC di Supabase), sehingga transaksi pukul 00:00–07:00 WIB tersimpan bertanggal hari sebelumnya dan merembet ke batas periode budget, dashboard, serta laporan. Default diganti menjadi `(current_timestamp at time zone 'Asia/Jakarta')::date`, dan kalimat "tampilkan berdasarkan zona waktu preferensi pengguna" di §3 diganti — MVP tidak punya preferensi timezone per pengguna.
- Keputusan #7 (saldo negatif) diambil: **saldo wallet boleh negatif, dengan konfirmasi**. Transaksi tidak pernah ditolak karena saldo kurang; `INSUFFICIENT_BALANCE` berubah dari kode penolakan menjadi **kode peringatan**, dan UI meminta konfirmasi sebelum menyimpan. Celah penegakan yang dicatat di §19.7 karenanya tertutup tanpa menambah langkah pada urutan 9 langkah wajib, tanpa constraint database (tidak mungkin — saldo adalah agregasi baris lain, CHECK hanya melihat barisnya sendiri), dan tanpa permukaan race condition. Klausa "kecuali wallet tertentu mengizinkannya" dibuang: tidak ada kolom izin saldo negatif per wallet. Kalimat bersyarat yang menunggu keputusan ini diperbarui di `USER_FLOW.md`, `02_UI/03_PAGE_LAYOUT_SPECIFICATION.md`, `API_AND_SERVER_ACTIONS.md`, `VALIDATION_AND_ERROR_HANDLING.md`, dan `BUSINESS_LOGIC.md` §6.5–6.6. Tersisa satu keputusan Tahap 1 yang terbuka: #5.
- Keputusan #5 (budget per kategori) diambil: **satu budget per kategori per periode**, ditegakkan `unique (user_id, category_id, start_date)` di database. Dua hal ikut berubah karena constraint-nya tidak bisa benar tanpa itu: `budgets.category_id` menjadi NOT NULL dan kolom `budgets.wallet_id` **dihapus** (cakupan per wallet tidak pernah diminta produk — `FINTRACK_FEATURES` §3.6 dan UI hanya mengenal budget per kategori, sedangkan kolom nullable membuat unique constraint tidak menggigit karena PostgreSQL menganggap dua NULL berbeda); dan satu periode budget dibatasi **satu bulan kalender penuh** lewat `check (extract(day from start_date) = 1)` dan `check (end_date = (start_date + interval '1 month' - interval '1 day')::date)`, sebab tanpa itu dua budget bulanan dengan rentang tumpang-tindih tetap lolos unique constraint.
- Ditambahkan trigger `budgets_validate_category`: aturan "kategori budget harus milik user atau kategori sistem" sudah tertulis di `DATABASE_DESIGN.md` §4.5 sejak awal, tetapi tidak ditegakkan FK maupun trigger mana pun. Trigger ini juga mewajibkan kategorinya bertipe `EXPENSE`. Pola mengikuti `transactions_validate_category` — composite FK tidak bisa dipakai karena kategori sistem ber-`user_id` NULL.
- **Seluruh keputusan Tahap 1 selesai.** `BUSINESS_LOGIC.md` §19.2 kini kosong: migration awal tidak lagi diblokir keputusan bisnis mana pun.

### Notes
- Keputusan bisnis yang masih terbuka dicatat pada satu tabel di `BUSINESS_LOGIC.md` §19; jangan membuat daftar keputusan terbuka baru di dokumen lain.
- Dokumen ini belum menyatakan fitur aplikasi telah diimplementasikan.

## [1.0.0] - Documentation baseline

### Added
- Dokumentasi produk, UI/UX, frontend, backend, database, keamanan, QA, DevOps, aset, dan project management.
