# FinTrack — Project Roadmap & Developer Task Breakdown

## 1. Tujuan
Memecah pengembangan FinTrack menjadi tahap yang dapat dikerjakan, diuji, dan direview.

## 2. Tahap 0 — Project foundation
- [ ] Buat repository GitHub.
- [ ] Inisialisasi Next.js App Router + TypeScript.
- [ ] Konfigurasi linting dan formatting.
- [ ] Siapkan struktur folder.
- [ ] Buat `.env.example`.
- [ ] Buat Supabase development project.
- [ ] Tambahkan dokumentasi setup.

**Selesai jika:** aplikasi berjalan lokal dan repository dapat dibangun.

## 3. Tahap 1 — Database dan security
- [ ] Finalisasi schema.
- [ ] Buat migration awal.
- [ ] Buat foreign key, check constraint, dan index.
- [ ] Aktifkan RLS.
- [ ] Buat policy per tabel.
- [ ] Uji isolasi dua akun.
- [ ] Buat seed data dummy.

**Selesai jika:** database dapat digunakan dan data antar-user terisolasi.

## 4. Tahap 2 — Authentication
- [ ] Register email/password.
- [ ] Login email/password.
- [ ] Google OAuth.
- [ ] Logout.
- [ ] Forgot/reset password.
- [ ] Route protection.
- [ ] Profile bootstrap.

**Selesai jika:** seluruh alur auth bekerja pada lokal dan preview.

## 5. Tahap 3 — Core finance
Urutan rekomendasi:
1. Wallet CRUD.
2. Category management.
3. Income transaction.
4. Expense transaction.
5. Transfer atomik.
6. Transaction list, detail, edit, dan filter.

**Selesai jika:** saldo setiap wallet benar dan transfer tidak dihitung sebagai income/expense.

## 6. Tahap 4 — Budget dan insight
- [ ] Budget per kategori/periode.
- [ ] Progress budget.
- [ ] Dashboard summary.
- [ ] Laporan income vs expense.
- [ ] Filter rentang tanggal.
- [ ] CSV export.

**Selesai jika:** angka dashboard dan laporan cocok dengan transaksi sumber.

## 7. Tahap 5 — Quality dan release
- [ ] Unit test.
- [ ] Integration test.
- [ ] RLS test.
- [ ] E2E test alur kritis.
- [ ] Responsive dan accessibility review.
- [ ] Production environment.
- [ ] Domain dan OAuth redirect production.
- [ ] Smoke test pasca-deploy.

## 8. Fitur setelah MVP
- Savings goals.
- Recurring transactions.
- Notifications.
- Advanced analytics.
- Multi-currency.
- Mobile app.

Fitur lanjutan tidak boleh menunda kestabilan wallet, transaksi, transfer, budget, dan laporan inti.

## 9. Open decisions

Seluruh keputusan terbuka proyek ini dikonsolidasikan ke satu tabel di `05_DATABASE/BUSINESS_LOGIC.md` §19, lengkap dengan tahap roadmap yang diblokir dan rekomendasi default. Jangan menambah daftar keputusan terbuka di dokumen ini — tambahkan ke tabel tersebut.

## 10. Prioritas
Gunakan prioritas:
- **P0**: keamanan, integritas saldo, transfer atomik, autentikasi.
- **P1**: transaksi, wallet, kategori, budget.
- **P2**: dashboard, laporan, export.
- **P3**: fitur lanjutan dan personalisasi.
