# API_AND_SERVER_ACTIONS.md

# FinTrack — API & Server Actions Specification

> Acuan implementasi komunikasi server untuk FinTrack.  
> Stack yang digunakan: **Next.js App Router + TypeScript + Supabase Auth + Supabase PostgreSQL + RLS + Vercel**.  
> Pola MVP: **Server Actions untuk mutasi dari web app**, Server Components untuk pembacaan data di server, dan Route Handlers hanya untuk kebutuhan HTTP/integrasi yang memang diperlukan.  
> Tidak menggunakan NestJS, Express, atau backend terpisah.

---

## 1. Tujuan Dokumen

Dokumen ini menetapkan:
- Kapan menggunakan Server Actions, Server Components, dan Route Handlers.
- Daftar operasi server yang dibutuhkan setiap fitur FinTrack.
- Aturan autentikasi, validasi, otorisasi, dan format respons.
- Cara berinteraksi dengan Supabase secara aman.
- Pola error handling, cache revalidation, dan pengujian.

Dokumen ini harus dibaca bersama:
- `ARCHITECTURE.md`
- `DATABASE_DESIGN.md`
- `BUSINESS_LOGIC.md`
- `FINTRACK_FEATURES.md`
- `USER_FLOW.md`

Nama tabel, enum, dan kolom yang digunakan dalam implementasi wajib diselaraskan dengan `DATABASE_DESIGN.md`.

## 2. Arsitektur Komunikasi

```mermaid
flowchart TD
    A[Browser / Next.js UI] --> B[Server Component]
    A --> C[Server Action]
    A --> D[Route Handler bila diperlukan]
    B --> E[Supabase SSR Client]
    C --> E
    D --> E
    E --> F[Supabase Auth]
    E --> G[Supabase PostgreSQL]
    G --> H[Row Level Security]
    I[Vercel] --> A
```

### 2.1 Server Components — membaca data
Gunakan Server Components untuk mengambil data yang dibutuhkan saat halaman dirender, misalnya:
- Ringkasan dashboard.
- Daftar transaksi.
- Detail wallet.
- Daftar budget.
- Data laporan.

Server Component dapat memanggil fungsi query server-side di `src/features/*/queries.ts` atau modul sejenis. Tidak perlu membuat HTTP API internal hanya agar Server Component memanggil endpoint aplikasi sendiri.

### 2.2 Server Actions — mutasi dari UI Next.js
Gunakan Server Actions untuk operasi yang dipicu oleh pengguna dari aplikasi web, misalnya:
- Membuat transaksi.
- Mengedit transaksi.
- Menghapus/membatalkan transaksi.
- Membuat wallet.
- Mengarsipkan wallet.
- Membuat atau mengubah budget.

Server Actions berjalan di server Next.js. Walaupun dipanggil seperti fungsi dari UI, perlakukan setiap Server Action sebagai endpoint yang dapat diserang: verifikasi session, validasi input, dan otorisasi setiap operasi.

### 2.3 Route Handlers — endpoint HTTP
Route Handlers digunakan saat ada kebutuhan untuk menyediakan endpoint HTTP yang dapat dipanggil oleh pihak lain atau proses yang memang membutuhkan HTTP, misalnya:
- Callback OAuth.
- Webhook eksternal.
- Integrasi aplikasi mobile di masa depan.
- Endpoint ekspor atau unduhan jika implementasinya membutuhkan streaming HTTP.
- Health check yang aman dan tidak membocorkan konfigurasi.

Jangan membuat Route Handler untuk semua operasi CRUD jika tidak ada konsumen HTTP selain UI Next.js.

## 3. Struktur Folder yang Disarankan

```text
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── transactions/
│   │   ├── wallets/
│   │   ├── budgets/
│   │   └── reports/
│   ├── auth/
│   │   └── callback/
│   └── api/
│       └── webhooks/
│           └── [provider]/
│               └── route.ts
├── features/
│   ├── transactions/
│   │   ├── actions.ts
│   │   ├── queries.ts
│   │   ├── schemas.ts
│   │   └── types.ts
│   ├── wallets/
│   ├── budgets/
│   └── reports/
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── validations/
│   └── errors/
└── types/
    └── database.types.ts
```

Struktur ini adalah rekomendasi. Jika struktur repository yang sudah dibuat berbeda, pertahankan satu pola yang konsisten dan hindari duplikasi fungsi.

## 4. Konfigurasi Supabase Client

Gunakan:
- `@supabase/supabase-js`
- `@supabase/ssr`

Pisahkan client browser dan server. Jangan menggunakan service role key pada browser.

### 4.1 Environment variables

`.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Catatan:
- Isi nilai dari dashboard Supabase.
- Nama key mengikuti jenis key yang tersedia pada project Supabase.
- Variabel dengan prefix `NEXT_PUBLIC_` dapat terekspos ke browser; hanya URL dan publishable/anon key yang memang dirancang untuk penggunaan client.
- Jangan menambahkan `SUPABASE_SERVICE_ROLE_KEY` ke variabel `NEXT_PUBLIC_*`.
- Jika suatu proses administratif benar-benar membutuhkan service role, simpan hanya di environment server dan jangan gunakan untuk request pengguna biasa. MVP sebaiknya memakai session pengguna dan RLS.

### 4.2 Browser client

`src/lib/supabase/client.ts`:

```ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

### 4.3 Server client

`src/lib/supabase/server.ts`:

```ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch {
            // Server Component tidak dapat menulis cookie.
            // Refresh session ditangani pada alur middleware/proxy
            // sesuai versi Next.js yang digunakan.
          }
        },
      },
    }
  )
}
```

> Catatan versi: sesuaikan mekanisme pembaruan session dengan versi Next.js yang dipakai. Versi Next.js terbaru dapat menggunakan konvensi `proxy.ts`; versi sebelumnya lazim menggunakan `middleware.ts`. Ikuti dokumentasi versi project, jangan menyalin konfigurasi lintas versi tanpa pemeriksaan.

## 5. Aturan Wajib untuk Setiap Operasi Server

Semua Server Actions dan Route Handlers yang mengakses data privat wajib mengikuti urutan berikut:

1. Buat Supabase server client yang menggunakan cookie session pengguna.
2. Verifikasi identitas dengan `supabase.auth.getUser()` pada server.
3. Jika tidak ada pengguna valid, hentikan proses dengan status unauthenticated.
4. Validasi input menggunakan schema validator di server, misalnya Zod.
5. Pastikan semua ID relasi (wallet, category, budget, transaction) memang dapat diakses pengguna.
6. Jalankan query menggunakan client yang terikat session pengguna agar RLS berlaku.
7. Tangani error Supabase tanpa membocorkan detail internal.
8. Revalidate path/tag yang datanya berubah.
9. Kembalikan hasil terstruktur dan aman untuk client.

**Jangan:**
- Mempercayai `user_id` dari browser.
- Menganggap menyembunyikan tombol di UI sebagai otorisasi.
- Menggunakan service role key untuk melewati RLS pada operasi pengguna biasa.
- Mengirim object error database mentah ke client.
- Menaruh secret di source code atau variabel `NEXT_PUBLIC_*`.

## 6. Format Hasil Server Action

Gunakan satu kontrak hasil yang konsisten:

```ts
export type ActionResult<T> =
  | {
      success: true
      data: T
      message?: string
    }
  | {
      success: false
      error: {
        code: string
        message: string
        fieldErrors?: Record<string, string[]>
      }
    }
```

Contoh hasil berhasil:

```ts
{
  success: true,
  data: { id: 'transaction-id' },
  message: 'Transaksi berhasil disimpan.'
}
```

Contoh hasil gagal:

```ts
{
  success: false,
  error: {
    code: 'VALIDATION_ERROR',
    message: 'Periksa kembali data yang dimasukkan.',
    fieldErrors: {
      amount: ['Nominal harus lebih besar dari 0.']
    }
  }
}
```

Jangan mengembalikan stack trace, SQL, token, atau konfigurasi internal.

## 7. Validasi Input

Gunakan schema validation di server, misalnya Zod. Contoh sederhana:

```ts
import { z } from 'zod'

export const createExpenseSchema = z.object({
  amount: z.coerce.number().positive(),
  walletId: z.string().uuid(),
  categoryId: z.string().uuid(),
  transactionDate: z.string().date(),
  note: z.string().trim().max(500).optional(),
})
```

Catatan:
- Contoh di atas hanya ilustrasi. Untuk uang, pastikan konversi dan presisi sesuai `numeric(14,2)`; hindari kesalahan floating-point.
- Pastikan schema cocok dengan tipe ID dan kolom aktual pada database.
- Validasi client boleh digunakan untuk UX, tetapi server tetap wajib memvalidasi.
- Validasi kategori harus memastikan jenis kategori cocok dengan jenis transaksi.

## 8. Daftar Server Actions MVP

### 8.1 Authentication
Autentikasi Supabase umumnya menggunakan Supabase Auth SDK dari alur server/client dan callback Route Handler, bukan membuat tabel password sendiri.

| Operasi | Mekanisme | Keterangan |
|---|---|---|
| Register email/password | Supabase Auth SDK | Buat akun |
| Login email/password | Supabase Auth SDK | Buat session |
| Login Google | Supabase OAuth + callback | OAuth redirect |
| Logout | Supabase Auth SDK | Hapus session |
| Forgot password | Supabase Auth SDK | Kirim reset email |
| OAuth callback | Route Handler | Tukar authorization code menjadi session |

Jangan pernah menyimpan password mentah di tabel aplikasi.

### 8.2 Wallet

| Nama operasi | Input utama | Perilaku |
|---|---|---|
| `createWallet` | name, type, openingBalance | Validasi dan buat wallet |
| `updateWallet` | walletId, name, type | Ubah data yang diizinkan |
| `archiveWallet` | walletId | Nonaktifkan wallet yang sudah punya riwayat |
| `deleteWallet` | walletId | Hanya jika aman dan belum direferensikan |

Semua operasi harus memverifikasi kepemilikan wallet. Perubahan `openingBalance` setelah transaksi pertama mengikuti aturan `BUSINESS_LOGIC.md`.

### 8.3 Transactions

| Nama operasi | Input utama | Perilaku |
|---|---|---|
| `createIncome` | amount, walletId, categoryId, date, note | Buat income |
| `createExpense` | amount, walletId, categoryId, date, note | Buat expense |
| `createTransfer` | amount, fromWalletId, toWalletId, date, note | Buat transfer atomik |
| `updateTransaction` | transactionId, data perubahan | Ubah transaksi milik pengguna |
| `deleteTransaction` | transactionId | Hapus/batalkan sesuai kebijakan |
| `getTransaction` | transactionId | Query server-side; pastikan RLS berlaku |

Satu endpoint/action generik `createTransaction` juga dapat dipakai jika schema discriminated union untuk `INCOME`, `EXPENSE`, dan `TRANSFER` dibuat jelas. Pilih satu pola konsisten; jangan menduplikasi aturan bisnis di beberapa tempat.

#### Contoh Server Action untuk income

`src/features/transactions/actions.ts`:

```ts
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const incomeSchema = z.object({
  amount: z.coerce.number().positive(),
  walletId: z.string().uuid(),
  categoryId: z.string().uuid(),
  transactionDate: z.string().date(),
  note: z.string().trim().max(500).optional(),
})

export async function createIncome(input: unknown) {
  const parsed = incomeSchema.safeParse(input)

  if (!parsed.success) {
    return {
      success: false as const,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Periksa kembali data transaksi.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
    }
  }

  const supabase = await createClient()
  const { data: authData, error: authError } =
    await supabase.auth.getUser()

  if (authError || !authData.user) {
    return {
      success: false as const,
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Silakan login kembali.',
      },
    }
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: authData.user.id,
      type: 'INCOME',
      amount: parsed.data.amount,
      wallet_id: parsed.data.walletId,
      category_id: parsed.data.categoryId,
      transaction_date: parsed.data.transactionDate,
      note: parsed.data.note ?? null,
    })
    .select('id')
    .single()

  if (error) {
    // Log detail teknis di server sesuai kebijakan logging.
    return {
      success: false as const,
      error: {
        code: 'DATABASE_ERROR',
        message: 'Transaksi belum dapat disimpan.',
      },
    }
  }

  revalidatePath('/dashboard')
  revalidatePath('/transactions')
  revalidatePath('/wallets')
  revalidatePath('/reports')

  return {
    success: true as const,
    data: { id: data.id },
    message: 'Pemasukan berhasil disimpan.',
  }
}
```

> Contoh ini adalah pola dasar, bukan implementasi final. Tambahkan validasi kepemilikan/jenis kategori dan wallet, penanganan presisi nominal, serta constraint database. RLS tetap wajib. MVP tidak memeriksa kecukupan saldo (keputusan #7, `BUSINESS_LOGIC.md` §19.1), jadi pola ini cukup. Jika kelak ada kebijakan yang menolak transaksi berdasarkan saldo, jangan menerapkannya dengan membaca saldo lalu insert biasa — dua request bersamaan akan sama-sama lolos; pindahkan operasinya ke database function/RPC yang mengunci baris wallet.

### 8.4 Atomic transfer

Transfer perlu dijalankan sebagai satu operasi database yang atomik.

Rekomendasi:
- Buat PostgreSQL function/RPC khusus untuk transfer.
- Function memverifikasi wallet sumber dan tujuan dimiliki `auth.uid()`.
- Tolak wallet sumber dan tujuan yang sama.
- Validasi nominal.
- Jangan memblokir transaksi karena saldo kurang (keputusan #7, `BUSINESS_LOGIC.md` §19.1). Hitung saldo setelah transaksi hanya untuk menentukan peringatan `INSUFFICIENT_BALANCE`; karena tidak ada penolakan, pemeriksaan ini tidak butuh kunci baris maupun RPC khusus.
- Insert satu record transaksi bertipe `TRANSFER` sesuai desain database.
- Gunakan constraint dan/atau mekanisme idempotency untuk mencegah transfer ganda akibat retry.
- Panggil RPC dari Server Action menggunakan Supabase client yang terikat session.
- Jangan memecah transfer menjadi dua insert dari browser.

Contoh kontrak fungsi konseptual:

```ts
type CreateTransferInput = {
  amount: string
  fromWalletId: string
  toWalletId: string
  transactionDate: string
  note?: string
}
```

Gunakan string decimal untuk nominal jika diperlukan agar tidak terjadi pembulatan floating-point.

### 8.5 Categories

| Operasi | Mekanisme |
|---|---|
| Daftar kategori | Server Component query |
| Buat kategori kustom | Server Action |
| Ubah kategori kustom | Server Action |
| Arsipkan kategori | Server Action |

Kategori sistem tidak boleh diubah pengguna. Pastikan kategori income/expense cocok dengan jenis transaksi.

### 8.6 Budgets

| Operasi | Mekanisme |
|---|---|
| Daftar budget | Server Component query |
| Detail budget dan realisasi | Server Component query |
| Buat budget | Server Action |
| Ubah budget | Server Action |
| Hapus/arsip budget | Server Action sesuai aturan produk |

Realisasi budget dihitung dari transaksi expense pada kategori dan periode terkait. Jangan mempercayai nilai `actual` yang dikirim client.

## 9. Query Server untuk Halaman

Gunakan fungsi query server-side agar logika pembacaan tidak tersebar di komponen.

Contoh daftar transaksi:

`src/features/transactions/queries.ts`:

```ts
import { createClient } from '@/lib/supabase/server'

export async function getTransactions() {
  const supabase = await createClient()

  const { data: authData } = await supabase.auth.getUser()

  if (!authData.user) {
    throw new Error('UNAUTHENTICATED')
  }

  const { data, error } = await supabase
    .from('transactions')
    .select(`
      id,
      type,
      amount,
      transaction_date,
      note,
      wallet_id,
      category_id
    `)
    .order('transaction_date', { ascending: false })

  if (error) {
    throw new Error('FAILED_TO_LOAD_TRANSACTIONS')
  }

  return data
}
```

Dengan RLS aktif, query hanya mengembalikan data yang boleh diakses session pengguna. Tambahkan pagination dan filter tanggal untuk dataset besar.

### Query yang dibutuhkan per halaman

| Halaman | Data yang dibaca |
|---|---|
| Dashboard | Saldo wallet, income, expense, net cash flow, transaksi terbaru |
| Transactions | Daftar transaksi, wallet, kategori, filter |
| Wallets | Daftar wallet dan saldo hasil perhitungan |
| Budgets | Budget, realisasi, sisa, persentase |
| Reports | Agregasi income/expense per periode/kategori |
| Profile | Profil dan preferensi pengguna |

## 10. Route Handlers

### 10.1 Callback OAuth

Gunakan Route Handler untuk callback OAuth Supabase, misalnya:

`src/app/auth/callback/route.ts`

```ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (!code) {
    return NextResponse.redirect(
      new URL('/login?error=oauth_callback', origin)
    )
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(
      new URL('/login?error=oauth_callback', origin)
    )
  }

  // Dalam implementasi produksi, validasi next sebagai path internal
  // agar tidak menjadi open redirect.
  const safeNext = next.startsWith('/') && !next.startsWith('//')
    ? next
    : '/dashboard'

  return NextResponse.redirect(new URL(safeNext, origin))
}
```

Pastikan URL callback, Site URL, dan redirect URLs dikonfigurasi di Supabase serta Google Cloud OAuth. Validasi redirect tujuan untuk mencegah open redirect.

### 10.2 Webhook eksternal (bila diperlukan)

Jika kelak menggunakan layanan eksternal yang mengirim webhook:
- Buat endpoint khusus provider.
- Verifikasi signature/token sesuai dokumentasi provider.
- Jangan menganggap request aman hanya karena URL sulit ditebak.
- Terapkan idempotency untuk event yang dapat dikirim ulang.
- Batasi data yang diterima dan dicatat.
- Webhook bukan bagian wajib MVP jika belum ada integrasi eksternal.

### 10.3 Mobile API (masa depan)

Jika FinTrack kelak memiliki aplikasi mobile native, Route Handlers dapat menyediakan kontrak API versioned, misalnya `/api/v1/transactions`. Pada saat itu tentukan:
- Skema request/response.
- Autentikasi bearer/session.
- Pagination dan filtering.
- Rate limiting.
- Versioning dan kompatibilitas.
- Dokumentasi OpenAPI bila dibutuhkan.

Tidak perlu membangun API mobile sekarang jika produk hanya berupa web Next.js.

## 11. Cache dan Revalidation

Setelah mutasi berhasil, perbarui halaman yang datanya terpengaruh.

| Mutasi | Path yang perlu diperbarui |
|---|---|
| Buat/edit/hapus transaksi | `/dashboard`, `/transactions`, `/wallets`, `/budgets`, `/reports` |
| Buat/edit/arsip wallet | `/dashboard`, `/wallets`, `/transactions`, `/reports` |
| Buat/edit budget | `/dashboard`, `/budgets` |
| Ubah profil/preferensi | Halaman profil dan layout yang menampilkan preferensi |

Gunakan `revalidatePath` atau `revalidateTag` sesuai strategi cache aplikasi. Jangan menandai data finansial privat sebagai cache publik atau membagikan cache lintas pengguna.

## 12. Pagination, Filter, dan Sorting

Untuk daftar transaksi:
- Gunakan pagination server-side.
- Default sorting: tanggal transaksi terbaru.
- Filter yang didukung: rentang tanggal, jenis transaksi, wallet, kategori.
- Validasi nilai filter di server.
- Batasi ukuran page agar query tidak mengembalikan dataset tanpa batas.
- Gunakan urutan stabil, misalnya tanggal transaksi lalu `created_at`/ID sebagai tie-breaker.
- Pastikan jumlah total dan data halaman menerapkan filter dan RLS yang sama.

## 13. Keamanan

Checklist wajib:
- [ ] Semua operasi privat memverifikasi pengguna di server.
- [ ] RLS aktif pada tabel privat.
- [ ] Policy SELECT/INSERT/UPDATE/DELETE sesuai kepemilikan pengguna.
- [ ] Semua foreign key relasi diverifikasi kepemilikannya.
- [ ] Service role key tidak ada di browser.
- [ ] Input divalidasi di server.
- [ ] Error internal tidak dikirim mentah ke client.
- [ ] OAuth callback memvalidasi redirect.
- [ ] Webhook (jika ada) memverifikasi signature dan idempotency.
- [ ] Mutasi finansial atomik jika terdiri dari beberapa langkah.
- [ ] Rate limiting dipertimbangkan untuk endpoint sensitif.
- [ ] Log tidak menyimpan password, token, atau data sensitif yang tidak diperlukan.

## 14. Status Error dan HTTP

Untuk Server Actions, gunakan `ActionResult` konsisten. Untuk Route Handlers, gunakan status HTTP yang sesuai.

| Kondisi | Kode internal | HTTP yang lazim |
|---|---|---:|
| Berhasil | `OK` | 200 / 201 |
| Input salah | `VALIDATION_ERROR` | 400 |
| Belum login | `UNAUTHENTICATED` | 401 |
| Tidak punya akses | `FORBIDDEN` | 403 |
| Data tidak ditemukan | `NOT_FOUND` | 404 |
| Konflik/duplikat | `CONFLICT` | 409 |
| Terlalu banyak request | `RATE_LIMITED` | 429 |
| Kegagalan server | `INTERNAL_ERROR` | 500 |

Pada aplikasi, untuk mencegah kebocoran informasi, data milik pengguna lain dapat diperlakukan sebagai `NOT_FOUND` alih-alih mengungkap keberadaan data tersebut.

## 15. Testing Plan untuk API dan Server Actions

### Server Actions
- [ ] Pengguna belum login tidak dapat membuat transaksi.
- [ ] Input nominal nol/negatif ditolak.
- [ ] Wallet milik pengguna lain ditolak oleh RLS.
- [ ] Kategori yang tidak sesuai jenis transaksi ditolak.
- [ ] Create/update/delete memperbarui saldo dan laporan.
- [ ] Transfer gagal seluruhnya jika salah satu validasi gagal.
- [ ] Request retry tidak membuat transaksi ganda jika idempotency diterapkan.
- [ ] Error database tidak membocorkan detail internal.

### Route Handlers
- [ ] OAuth callback berhasil membuat session.
- [ ] OAuth callback tanpa code ditangani.
- [ ] Redirect `next` eksternal ditolak.
- [ ] Webhook tanpa signature valid ditolak jika webhook diaktifkan.
- [ ] Endpoint tidak mengembalikan data pengguna lain.
- [ ] Status HTTP dan format response konsisten.

### RLS
Uji menggunakan minimal dua akun berbeda:
- Akun A hanya dapat membaca data A.
- Akun B hanya dapat membaca data B.
- Akun A tidak dapat mengubah atau menghapus data B meskipun mengetahui ID-nya.
- Insert dengan `user_id` palsu harus ditolak atau tidak memberi akses lintas pengguna.

## 16. Urutan Implementasi yang Disarankan

1. Buat Supabase browser dan server client.
2. Implementasikan session refresh sesuai versi Next.js.
3. Implementasikan auth callback dan proteksi halaman.
4. Generate TypeScript database types dari schema Supabase.
5. Implementasikan schema validasi.
6. Implementasikan query wallet dan transaksi.
7. Implementasikan Server Actions wallet.
8. Implementasikan Server Actions income dan expense.
9. Implementasikan database RPC untuk transfer atomik.
10. Implementasikan budget dan report queries.
11. Tambahkan cache revalidation.
12. Uji RLS dengan dua akun.
13. Tambahkan Route Handler hanya saat ada kebutuhan nyata.

## 17. Definition of Done

Fitur server dinyatakan selesai apabila:
- Mengikuti kontrak dan pola dokumen ini.
- Autentikasi dan otorisasi diverifikasi di server.
- Input divalidasi di server.
- RLS dan constraint database diuji.
- Hasil sukses dan gagal mengikuti format konsisten.
- Cache/revalidation tidak menampilkan data lama atau lintas pengguna.
- Operasi finansial menjaga integritas data.
- Test terkait lulus.
- Tidak ada secret yang terekspos ke browser.

---

## 18. Referensi Dokumentasi Resmi

- Next.js App Router: https://nextjs.org/docs/app
- Next.js Server Actions: https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations
- Next.js Route Handlers: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- Supabase SSR with Next.js: https://supabase.com/docs/guides/auth/server-side/nextjs
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase JavaScript Client: https://supabase.com/docs/reference/javascript/introduction

**Catatan akhir:** Dokumen ini adalah spesifikasi implementasi awal. Periksa kembali API dan konfigurasi sesuai versi Next.js, Supabase SSR, dan package yang benar-benar dipasang pada repository FinTrack. Jangan menganggap contoh kode sebagai pengganti pengujian di environment development.
