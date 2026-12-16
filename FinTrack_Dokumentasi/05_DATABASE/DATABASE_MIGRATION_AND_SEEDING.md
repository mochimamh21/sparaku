# FinTrack — Database Migration & Seed Data Guide

## 1. Tujuan
Mengatur perubahan schema PostgreSQL agar dapat dilacak, direview, diuji, dan diterapkan secara konsisten.

## 2. Lokasi file
```text
supabase/
  migrations/
    0001_initial_schema.sql
    0002_rls_policies.sql
    0003_transaction_functions.sql
  seed.sql
```
Nomor dan nama file merupakan contoh. Ikuti urutan migration yang benar-benar digunakan repository.

## 3. Aturan migration
- Satu migration untuk satu kelompok perubahan yang logis.
- Migration yang sudah diterapkan tidak diedit sembarangan; buat migration baru.
- Tambahkan constraint, index, foreign key, dan policy bersama perubahan terkait.
- Gunakan transaksi SQL bila sesuai.
- Hindari destructive migration tanpa backup dan rencana pemulihan.
- Review dampak migration terhadap versi aplikasi yang sedang berjalan.

## 4. Skema domain yang perlu dicakup
Selaraskan nama kolom dan tabel dengan `DATABASE_DESIGN.md`:
- profiles
- wallets
- categories
- transactions
- budgets
- savings goals dan recurring transactions hanya saat fitur tersebut diaktifkan.

## 5. Transfer atomik
Transfer harus dijalankan sebagai satu operasi database yang konsisten. Fungsi database perlu:
- Memastikan user terautentikasi.
- Memastikan kedua wallet dimiliki user yang sama.
- Memastikan wallet sumber dan tujuan berbeda.
- Memvalidasi nominal.
- Menulis satu representasi transfer sesuai model domain.
- Gagal seluruhnya jika salah satu validasi atau penulisan gagal.

Detail implementasi wajib mengikuti skema transaksi yang dipilih.

## 6. Index
Pertimbangkan index pada:
- `user_id`
- `wallet_id`
- `category_id`
- `transaction_date`
- kombinasi kolom yang sering dipakai filter, setelah melihat pola query aktual.

Jangan menambahkan index tanpa alasan karena index menambah biaya write dan penyimpanan.

## 7. Seed data
Seed hanya untuk development/test. Gunakan nilai fiktif dan hindari data pribadi. Jangan menanam password nyata atau token pada file seed.

## 8. Prosedur perubahan
1. Buat migration.
2. Jalankan di database lokal/staging.
3. Jalankan test schema, RLS, dan alur transaksi.
4. Review SQL.
5. Backup jika perubahan production berisiko.
6. Terapkan migration.
7. Verifikasi aplikasi dan data.

## 9. Checklist
- [ ] Schema konsisten dengan dokumen desain.
- [ ] Foreign key dan constraint sesuai.
- [ ] RLS aktif untuk tabel privat.
- [ ] Index berdasarkan query.
- [ ] Transfer diuji atomik.
- [ ] Seed hanya data dummy.
- [ ] Migration tercatat di Git.
