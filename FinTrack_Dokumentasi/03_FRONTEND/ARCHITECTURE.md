# FinTrack — Architecture & Technical Foundation

**Versi:** 1.1  
**Status:** Arsitektur yang dipilih untuk MVP  
**Keputusan:** Next.js + Supabase, tanpa backend server terpisah

## 1. Ringkasan Keputusan

FinTrack menggunakan satu aplikasi Next.js sebagai frontend sekaligus lapisan server aplikasi. Supabase menyediakan layanan autentikasi dan PostgreSQL. Vercel menjalankan aplikasi Next.js, sedangkan GitHub menyimpan source code dan dokumentasi.

Tidak ada NestJS, Express, Prisma, atau server backend terpisah pada MVP. Hindari membangun dua aplikasi/deployment yang harus dipelihara sebelum kebutuhan produk mengharuskannya.

## 2. Diagram Arsitektur

```mermaid
flowchart TB
    U[Pengguna / Browser] --> V[Vercel - Next.js App]
    V --> UI[UI: Server & Client Components]
    V --> SA[Server Actions / Route Handlers]
    UI -->|Supabase browser client| S[Supabase]
    SA -->|Supabase server client + user session| S
    S --> AUTH[Supabase Auth]
    S --> DB[(Supabase PostgreSQL)]
    DB --> RLS[Row Level Security]
    G[GitHub Repository] -->|CI / deploy integration| V
```

### Tanggung jawab setiap layanan

| Bagian | Teknologi | Tanggung jawab |
|---|---|---|
| UI dan routing | Next.js App Router + TypeScript | Halaman, layout, navigasi, form, grafik |
| Logika server aplikasi | Server Actions dan Route Handlers Next.js | Validasi, operasi bisnis, export CSV, respons HTTP |
| Autentikasi | Supabase Auth | Email/password, Google OAuth, sesi |
| Database | Supabase PostgreSQL | Menyimpan profil, wallet, transaksi, budget, dan data terkait |
| Otorisasi data | PostgreSQL RLS | Memastikan user hanya mengakses data miliknya |
| Hosting aplikasi | Vercel | Build dan menjalankan aplikasi Next.js |
| Source control | GitHub | Repository, versioning, pull request, issue |
| File (opsional) | Supabase Storage | Avatar atau file pendukung bila dibutuhkan |

## 3. Prinsip Implementasi

1. Gunakan Next.js App Router dan TypeScript.
2. Gunakan `@supabase/supabase-js` dan `@supabase/ssr`.
3. Buat Supabase browser client dan server client terpisah.
4. Untuk sesi SSR, gunakan cookie-based auth sesuai panduan Supabase.
5. Verifikasi identitas di sisi server sebelum menjalankan operasi privat.
6. Terapkan RLS pada seluruh tabel yang berisi data pengguna.
7. Gunakan user-scoped Supabase client untuk operasi normal agar RLS tetap berlaku.
8. Jangan menggunakan service role key di browser atau untuk operasi pengguna biasa.
9. Tempatkan validasi input dan aturan bisnis penting di server/database, bukan hanya pada form.
10. Gunakan SQL migrations yang disimpan di repository agar perubahan schema dapat direview dan diulang.
11. Gunakan database constraints untuk menjaga integritas data, termasuk nominal, foreign key, dan transfer.
12. Hindari duplikasi perhitungan saldo. Definisikan satu aturan bisnis dan gunakan konsisten pada semua halaman.

## 4. Struktur Repository

```text
fintrack/
├── public/
│   └── assets/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── forgot-password/
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   ├── transactions/
│   │   │   ├── wallets/
│   │   │   ├── categories/
│   │   │   ├── budgets/
│   │   │   └── reports/
│   │   ├── auth/
│   │   │   └── callback/
│   │   ├── actions/
│   │   └── api/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   ├── features/
│   │   ├── transactions/
│   │   ├── wallets/
│   │   ├── budgets/
│   │   └── reports/
│   ├── lib/
│   │   └── supabase/
│   │       ├── client.ts
│   │       ├── server.ts
│   │       └── middleware.ts
│   ├── types/
│   └── utils/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── docs/
├── .env.example
├── package.json
└── README.md
```

Catatan: contoh `middleware.ts` di atas mengikuti pola proyek yang menggunakan Next.js versi yang memanggil middleware. Pada Next.js 16, nama entrypoint yang digunakan untuk fungsi tersebut adalah `proxy.ts`; ikuti versi Next.js yang dipasang dan dokumentasi Supabase terkini.

## 5. Authentication

FinTrack mendukung dua cara masuk:

### 5.1 Email dan password
- Registrasi dengan nama, email, dan password.
- Login menggunakan email dan password.
- Reset password melalui email.
- Verifikasi email mengikuti konfigurasi Supabase Auth.
- Pesan error harus aman dan mudah dipahami.

### 5.2 Google OAuth
- Pengguna memilih tombol “Lanjutkan dengan Google”.
- Supabase Auth menjalankan OAuth dengan Google.
- Google Cloud OAuth Client ID dan Client Secret disimpan pada konfigurasi provider Supabase, bukan di source code.
- Redirect/callback URL harus didaftarkan dengan benar untuk localhost dan domain produksi.
- Setelah callback sukses, aplikasi memuat sesi pengguna dan mengarahkan ke dashboard atau onboarding.

Kedua metode login menggunakan identitas pengguna Supabase yang sama. Jika pengguna memakai email yang sama pada metode berbeda, perilaku penggabungan/identity linking harus mengikuti konfigurasi dan kebijakan Supabase; jangan membuat akun duplikat secara manual.

## 6. Environment Variables

Buat `.env.local` untuk pengembangan dan tambahkan nama variabel yang sama di Vercel Project Settings.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Jangan commit `.env.local`. Sertakan `.env.example` tanpa nilai rahasia.

Jika suatu kebutuhan administratif benar-benar memerlukan secret/service-role key, gunakan hanya pada server-only module dengan pembatasan akses yang ketat. MVP sebaiknya tidak memerlukannya untuk operasi CRUD pengguna.

## 7. Data Access dan Security

### 7.1 Pola akses
- Server Components: baca data privat menggunakan server client setelah memverifikasi user.
- Server Actions: validasi input, verifikasi sesi, jalankan operasi dan kembalikan hasil terstruktur.
- Route Handlers: gunakan hanya untuk kebutuhan HTTP yang memang memerlukan endpoint, misalnya callback atau export file.
- Client Components: gunakan untuk interaksi UI; jangan menjadikan validasi browser sebagai satu-satunya kontrol keamanan.

### 7.2 RLS
Setiap tabel milik pengguna harus memiliki kolom pemilik, umumnya `user_id`, yang mengacu pada `auth.users.id` atau tabel profil terkait. Aktifkan RLS dan buat policy untuk operasi SELECT, INSERT, UPDATE, dan DELETE sesuai kebutuhan.

Contoh pola policy (sesuaikan nama tabel dan kolom dengan schema final):

```sql
alter table public.wallets enable row level security;

create policy "Users can read their own wallets"
on public.wallets
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can create their own wallets"
on public.wallets
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their own wallets"
on public.wallets
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own wallets"
on public.wallets
for delete
to authenticated
using (auth.uid() = user_id);
```

Ulangi dan tinjau policy untuk semua tabel privat. Jangan menganggap menyembunyikan tombol atau memfilter data di UI sebagai otorisasi.

### 7.3 Keuangan dan integritas
- Simpan nominal sebagai `numeric`/decimal, bukan floating point.
- Tetapkan satuan mata uang MVP: IDR.
- Transfer antar-wallet harus tercatat sebagai transfer, bukan income atau expense.
- Debit dan kredit transfer harus konsisten dan atomik, idealnya melalui database function/RPC atau transaksi database yang sesuai.
- Pastikan relasi transaksi, wallet, kategori, budget, dan user divalidasi.
- Jangan mempercayai `user_id` dari input browser; identitas pemilik harus berasal dari sesi terverifikasi.

## 8. Alur Request

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server Action
    participant A as Supabase Auth
    participant D as PostgreSQL + RLS
    B->>N: Submit form
    N->>A: Verifikasi sesi / user
    A-->>N: Identitas terverifikasi
    N->>N: Validasi input dan aturan bisnis
    N->>D: Query dengan user-scoped client
    D->>D: Evaluasi RLS dan constraints
    D-->>N: Hasil operasi
    N-->>B: Success / validation error
    B->>B: Perbarui UI dan tampilkan feedback
```

## 9. Deployment

### Development
1. Clone repository dari GitHub.
2. Install dependencies.
3. Buat project Supabase.
4. Isi `.env.local`.
5. Jalankan migrations ke database development.
6. Jalankan aplikasi Next.js secara lokal.

### Production
1. Push repository ke GitHub.
2. Import repository tersebut ke Vercel.
3. Atur environment variables di Vercel.
4. Konfigurasikan URL produksi dan redirect OAuth di Supabase dan Google Cloud.
5. Terapkan migrations ke project Supabase production setelah direview.
6. Deploy dan uji alur register, login Google, login email, logout, dan akses data privat.

GitHub menyimpan source code; GitHub bukan tempat menjalankan backend aplikasi dalam arsitektur ini.

## 10. Kapan Perlu Backend Terpisah?

Belum diperlukan untuk MVP. Pertimbangkan service terpisah hanya jika ada kebutuhan nyata seperti worker berat, integrasi enterprise, proses asynchronous kompleks, API publik yang independen, atau tim backend yang membutuhkan siklus deployment terpisah. Saat itu, keputusan arsitektur dapat dievaluasi ulang.

## 11. Referensi Teknis

- Supabase SSR: https://supabase.com/docs/guides/auth/server-side
- Membuat Supabase client untuk SSR: https://supabase.com/docs/guides/auth/server-side/creating-a-client
- Supabase + Next.js quickstart: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- Supabase Auth: https://supabase.com/docs/guides/auth
- PostgreSQL RLS: https://supabase.com/docs/guides/database/postgres/row-level-security

