# FinTrack — Database Design

**Produk:** FinTrack — Personal Finance Tracker  
**Versi:** 1.0  
**Arsitektur:** Next.js + Supabase PostgreSQL + Supabase Auth  
**Status:** Draft teknis untuk MVP  
**Mata uang MVP:** IDR

---

## 1. Tujuan Dokumen

Dokumen ini menjadi acuan developer saat membuat schema database FinTrack di Supabase. Desain mengikuti spesifikasi fitur dan user flow FinTrack yang sudah disepakati.

Prinsip desain:

1. Data keuangan setiap pengguna terisolasi.
2. `auth.users` dari Supabase Auth menjadi sumber identitas akun.
3. Tabel privat memiliki `user_id` dan Row Level Security (RLS).
4. Nominal uang disimpan sebagai `numeric`, bukan `float` atau `double precision`.
5. Transfer antar-wallet tidak dihitung sebagai pemasukan atau pengeluaran.
6. Saldo wallet dihitung dari saldo awal dan transaksi agar tidak terjadi inkonsistensi akibat saldo tersimpan yang lupa diperbarui.
7. Schema dan perubahan database dikelola dengan SQL migrations di repository.
8. Fitur P1/P2 dapat ditambahkan setelah MVP stabil.

> Catatan: schema ini adalah rancangan awal yang perlu direview dan diuji di project Supabase development sebelum diterapkan ke production.

## 2. ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : has
    AUTH_USERS ||--o{ WALLETS : owns
    AUTH_USERS ||--o{ CATEGORIES : owns
    AUTH_USERS ||--o{ TRANSACTIONS : records
    AUTH_USERS ||--o{ BUDGETS : sets
    AUTH_USERS ||--o{ SAVINGS_GOALS : creates
    AUTH_USERS ||--o{ RECURRING_TRANSACTIONS : schedules
    AUTH_USERS ||--o{ NOTIFICATIONS : receives
    AUTH_USERS ||--|| USER_PREFERENCES : configures

    WALLETS ||--o{ TRANSACTIONS : source_wallet
    WALLETS ||--o{ TRANSACTIONS : destination_wallet
    CATEGORIES ||--o{ TRANSACTIONS : categorizes
    CATEGORIES ||--o{ BUDGETS : limits
    WALLETS ||--o{ BUDGETS : scopes
    WALLETS ||--o{ SAVINGS_GOALS : holds_funds
    CATEGORIES ||--o{ RECURRING_TRANSACTIONS : categorizes
    WALLETS ||--o{ RECURRING_TRANSACTIONS : uses
```

Relasi utama:
- Satu user memiliki satu profile dan satu user preference.
- Satu user dapat memiliki banyak wallet, kategori, transaksi, budget, savings goal, recurring transaction, dan notification.
- Transaksi `INCOME`/`EXPENSE` menggunakan satu wallet.
- Transaksi `TRANSFER` menggunakan wallet asal dan wallet tujuan.
- Budget dapat dibatasi per kategori, per wallet, atau gabungan keduanya.

## 3. Konvensi Database

| Item | Standar |
|---|---|
| Schema | `public` |
| Primary key | `uuid` dengan `gen_random_uuid()` |
| Identitas user | `auth.users.id` |
| Pemilik data | `user_id uuid not null` |
| Timestamp | `timestamptz` |
| Tanggal transaksi | `date` |
| Nominal | `numeric(14,2)` |
| Nama tabel/kolom | `snake_case` |
| Enum | Huruf kapital untuk nilai transaksi |
| Soft delete | Digunakan pada `transactions` (`deleted_at timestamptz`); tidak digunakan pada tabel lain. Lihat keputusan #1 di `BUSINESS_LOGIC.md` §19.1 |

Gunakan `timestamptz` untuk waktu pembuatan/perubahan dan `date` untuk tanggal bisnis transaksi atau periode anggaran. Simpan timestamp dalam UTC. Tampilkan dan hitung batas hari memakai timezone bisnis `Asia/Jakarta` — MVP tidak punya preferensi timezone per pengguna. Lihat keputusan #2 di `BUSINESS_LOGIC.md` §19.1, termasuk perbaikan `default current_date` pada `transactions`.

## 4. Tabel dan Kolom

### 4.1 `profiles`

Data profil aplikasi yang terkait dengan akun Supabase Auth.

| Kolom | Tipe | Aturan | Keterangan |
|---|---|---|---|
| `id` | uuid | PK, FK `auth.users.id`, ON DELETE CASCADE | ID akun |
| `full_name` | text | nullable | Nama tampilan |
| `avatar_url` | text | nullable | URL avatar |
| `created_at` | timestamptz | not null | Waktu dibuat |
| `updated_at` | timestamptz | not null | Waktu diperbarui |

Email dan password dikelola Supabase Auth, bukan disalin sebagai kredensial ke tabel `profiles`.

### 4.2 `wallets` — P0

| Kolom | Tipe | Aturan | Keterangan |
|---|---|---|---|
| `id` | uuid | PK | ID wallet |
| `user_id` | uuid | FK `auth.users.id`, not null | Pemilik |
| `name` | text | not null | Nama wallet |
| `type` | text | not null | `CASH`, `BANK`, `E_WALLET`, `OTHER` |
| `currency` | char(3) | not null, default `IDR` | Mata uang |
| `opening_balance` | numeric(14,2) | not null, default 0 | Saldo awal |
| `color` | text | nullable | Token warna UI |
| `icon` | text | nullable | Nama ikon |
| `is_archived` | boolean | not null, default false | Status arsip |
| `created_at` | timestamptz | not null | Waktu dibuat |
| `updated_at` | timestamptz | not null | Waktu diperbarui |

Aturan:
- `opening_balance` dapat bernilai nol atau positif. Jika produk nantinya mengizinkan saldo awal negatif, aturan ini perlu ditinjau.
- Wallet yang sudah memiliki transaksi sebaiknya diarsipkan, bukan dihapus permanen.
- MVP hanya menggunakan IDR; kolom currency disediakan agar schema tidak perlu dirombak jika multi-currency ditambahkan kelak.

### 4.3 `categories` — P0

Kategori pemasukan dan pengeluaran dapat berupa kategori bawaan sistem atau kategori buatan pengguna.

| Kolom | Tipe | Aturan | Keterangan |
|---|---|---|---|
| `id` | uuid | PK | ID kategori |
| `user_id` | uuid | nullable, FK `auth.users.id` | NULL untuk kategori sistem |
| `name` | text | not null | Nama kategori |
| `type` | text | `INCOME` atau `EXPENSE` | Jenis kategori |
| `icon` | text | nullable | Nama ikon |
| `color` | text | nullable | Token warna |
| `is_system` | boolean | not null, default false | Kategori bawaan |
| `created_at` | timestamptz | not null | Waktu dibuat |
| `updated_at` | timestamptz | not null | Waktu diperbarui |

Aturan:
- Kategori sistem dapat dibaca semua pengguna, tetapi tidak dapat diubah atau dihapus oleh pengguna.
- Kategori pribadi hanya dapat dikelola pemiliknya.
- Nama kategori tidak boleh kosong.
- Kategori harus sesuai dengan jenis transaksi.

### 4.4 `transactions` — P0

Satu tabel digunakan untuk pemasukan, pengeluaran, dan transfer.

| Kolom | Tipe | Aturan | Keterangan |
|---|---|---|---|
| `id` | uuid | PK | ID transaksi |
| `user_id` | uuid | FK `auth.users.id`, not null | Pemilik |
| `type` | text | `INCOME`, `EXPENSE`, `TRANSFER` | Jenis |
| `amount` | numeric(14,2) | not null, lebih dari 0 | Nominal |
| `transaction_date` | date | not null | Tanggal transaksi |
| `wallet_id` | uuid | FK wallets, nullable sesuai jenis | Wallet untuk income/expense |
| `from_wallet_id` | uuid | FK wallets, nullable | Wallet asal transfer |
| `to_wallet_id` | uuid | FK wallets, nullable | Wallet tujuan transfer |
| `category_id` | uuid | FK categories, nullable | Kategori income/expense |
| `description` | text | nullable | Catatan |
| `created_at` | timestamptz | not null | Waktu dibuat |
| `updated_at` | timestamptz | not null | Waktu diperbarui |
| `deleted_at` | timestamptz | nullable | Waktu penghapusan (soft delete); NULL berarti aktif |

Aturan bentuk data:
- `INCOME`: `wallet_id` wajib; `from_wallet_id` dan `to_wallet_id` harus NULL.
- `EXPENSE`: `wallet_id` wajib; `from_wallet_id` dan `to_wallet_id` harus NULL.
- `TRANSFER`: `from_wallet_id` dan `to_wallet_id` wajib dan harus berbeda; `wallet_id` dan `category_id` harus NULL.
- Semua wallet yang dirujuk harus dimiliki `user_id` yang sama.
- Kategori harus merupakan kategori sistem atau kategori milik user dan jenisnya sesuai dengan transaksi.
- Transfer disimpan sebagai satu record dengan dua wallet, bukan dua transaksi income/expense.
- Penghapusan transaksi bersifat **soft delete**: isi `deleted_at`, jangan hapus barisnya. Setiap query saldo, daftar, agregasi dashboard, dan realisasi budget **wajib** menyaring `deleted_at is null`. Ini keputusan #1 pada `BUSINESS_LOGIC.md` §19.1.

Saldo wallet dihitung sebagai berikut:

- Income: menambah saldo wallet.
- Expense: mengurangi saldo wallet.
- Transfer keluar: mengurangi saldo wallet asal.
- Transfer masuk: menambah saldo wallet tujuan.

Rumus saldo:

```text
wallet_balance =
  opening_balance
  + SUM(INCOME)
  - SUM(EXPENSE)
  - SUM(TRANSFER dari wallet)
  + SUM(TRANSFER ke wallet)
```

Transfer tidak mengubah total saldo gabungan semua wallet milik pengguna.

Setiap suku SUM di atas hanya mencakup transaksi dengan `deleted_at is null`.

### 4.5 `budgets` — P0

| Kolom | Tipe | Aturan | Keterangan |
|---|---|---|---|
| `id` | uuid | PK | ID budget |
| `user_id` | uuid | FK `auth.users.id`, not null | Pemilik |
| `name` | text | not null | Nama budget |
| `amount_limit` | numeric(14,2) | not null, lebih dari 0 | Batas anggaran |
| `period` | text | not null, MVP `MONTHLY` | Periode |
| `start_date` | date | not null | Awal periode |
| `end_date` | date | not null | Akhir periode |
| `category_id` | uuid | **not null**, kategori bertipe `EXPENSE` | Kategori yang dianggarkan |
| `created_at` | timestamptz | not null | Waktu dibuat |
| `updated_at` | timestamptz | not null | Waktu diperbarui |

Aturan:
- Budget hanya menghitung transaksi `EXPENSE`.
- Transfer dan income tidak dihitung.
- `category_id` wajib diisi dan harus kategori milik user atau kategori sistem bertipe `EXPENSE`. Ditegakkan trigger `budgets_validate_category`, sama seperti pada `transactions` — composite FK tidak bisa dipakai karena kategori sistem ber-`user_id` NULL.
- **Satu budget per kategori per periode** (keputusan #5, `BUSINESS_LOGIC.md` §19.1), ditegakkan `unique (user_id, category_id, start_date)`.
- Satu periode budget adalah **satu bulan kalender penuh**: `start_date` harus tanggal 1, dan `end_date` harus hari terakhir bulan yang sama. Tanpa ini, dua budget "bulanan" dengan rentang berbeda-tapi-tumpang-tindih untuk kategori yang sama akan lolos unique constraint.
- Budget tidak dibatasi per wallet. Kolom `wallet_id` dihapus: `FINTRACK_FEATURES` §3.6 dan `02_UI/03_PAGE_LAYOUT_SPECIFICATION.md` hanya mengenal budget per kategori, dan cakupan per wallet tidak pernah diminta produk.
- Pengeluaran aktual dihitung dari transaksi, bukan disimpan sebagai angka yang diedit terpisah.

### 4.6 `savings_goals` — P1

| Kolom | Tipe | Aturan | Keterangan |
|---|---|---|---|
| `id` | uuid | PK | ID target |
| `user_id` | uuid | FK `auth.users.id`, not null | Pemilik |
| `name` | text | not null | Nama target |
| `target_amount` | numeric(14,2) | not null, lebih dari 0 | Target nominal |
| `current_amount` | numeric(14,2) | not null, default 0 | Progres nominal |
| `target_date` | date | nullable | Tanggal target |
| `wallet_id` | uuid | nullable, FK wallets | Wallet terkait |
| `status` | text | `ACTIVE`, `COMPLETED`, `PAUSED` | Status |
| `created_at` | timestamptz | not null | Waktu dibuat |
| `updated_at` | timestamptz | not null | Waktu diperbarui |

Catatan: jika riwayat setoran/penarikan target tabungan ingin ditampilkan, tambahkan tabel `savings_goal_contributions` pada iterasi berikutnya. Jangan menganggap `current_amount` sebagai saldo wallet.

### 4.7 `recurring_transactions` — P1

| Kolom | Tipe | Aturan | Keterangan |
|---|---|---|---|
| `id` | uuid | PK | ID jadwal |
| `user_id` | uuid | FK `auth.users.id`, not null | Pemilik |
| `type` | text | `INCOME` atau `EXPENSE` | Jenis |
| `amount` | numeric(14,2) | not null, lebih dari 0 | Nominal |
| `wallet_id` | uuid | FK wallets, not null | Wallet |
| `category_id` | uuid | nullable, FK categories | Kategori |
| `description` | text | nullable | Catatan |
| `frequency` | text | `DAILY`, `WEEKLY`, `MONTHLY`, `YEARLY` | Frekuensi |
| `interval_value` | integer | not null, default 1 | Setiap berapa periode |
| `start_date` | date | not null | Tanggal mulai |
| `next_run_date` | date | not null | Jadwal berikutnya |
| `end_date` | date | nullable | Tanggal akhir |
| `is_active` | boolean | not null, default true | Status aktif |
| `last_generated_at` | timestamptz | nullable | Eksekusi terakhir |
| `created_at` | timestamptz | not null | Waktu dibuat |
| `updated_at` | timestamptz | not null | Waktu diperbarui |

Pembuatan transaksi berulang harus idempotent agar satu jadwal tidak menghasilkan transaksi ganda ketika job dicoba ulang. Implementasi scheduler/cron merupakan pekerjaan server-side terkontrol dan bukan tanggung jawab browser.

### 4.8 `notifications` — P1

| Kolom | Tipe | Aturan | Keterangan |
|---|---|---|---|
| `id` | uuid | PK | ID notifikasi |
| `user_id` | uuid | FK `auth.users.id`, not null | Penerima |
| `title` | text | not null | Judul |
| `message` | text | not null | Isi |
| `type` | text | not null | Jenis notifikasi |
| `read_at` | timestamptz | nullable | Waktu dibaca |
| `created_at` | timestamptz | not null | Waktu dibuat |

### 4.9 `user_preferences` — P1

| Kolom | Tipe | Aturan | Keterangan |
|---|---|---|---|
| `user_id` | uuid | PK, FK `auth.users.id` | Pemilik |
| `currency` | char(3) | not null, default `IDR` | Mata uang pilihan |
| `timezone` | text | not null, default `Asia/Jakarta` | Zona waktu |
| `date_format` | text | not null, default `DD/MM/YYYY` | Format tanggal |
| `theme` | text | not null, default `SYSTEM` | `LIGHT`, `DARK`, `SYSTEM` |
| `created_at` | timestamptz | not null | Waktu dibuat |
| `updated_at` | timestamptz | not null | Waktu diperbarui |

## 5. SQL Migration Awal (MVP)

Berikut baseline SQL untuk tabel P0. Jalankan melalui Supabase CLI migration atau SQL Editor pada project development setelah direview.

```sql
create extension if not exists pgcrypto;

create type public.transaction_type as enum ('INCOME', 'EXPENSE', 'TRANSFER');
create type public.wallet_type as enum ('CASH', 'BANK', 'E_WALLET', 'OTHER');
create type public.category_type as enum ('INCOME', 'EXPENSE');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  type public.wallet_type not null,
  currency char(3) not null default 'IDR',
  opening_balance numeric(14,2) not null default 0 check (opening_balance >= 0),
  color text,
  icon text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  type public.category_type not null,
  icon text,
  color text,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (is_system = true and user_id is null)
    or (is_system = false and user_id is not null)
  ),
  unique (id, user_id)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type public.transaction_type not null,
  amount numeric(14,2) not null check (amount > 0),
  transaction_date date not null default (current_timestamp at time zone 'Asia/Jakarta')::date,
  wallet_id uuid,
  from_wallet_id uuid,
  to_wallet_id uuid,
  category_id uuid,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,

  foreign key (wallet_id, user_id)
    references public.wallets(id, user_id),
  foreign key (from_wallet_id, user_id)
    references public.wallets(id, user_id),
  foreign key (to_wallet_id, user_id)
    references public.wallets(id, user_id),

  check (
    (
      type in ('INCOME', 'EXPENSE')
      and wallet_id is not null
      and from_wallet_id is null
      and to_wallet_id is null
    )
    or
    (
      type = 'TRANSFER'
      and wallet_id is null
      and from_wallet_id is not null
      and to_wallet_id is not null
      and from_wallet_id <> to_wallet_id
      and category_id is null
    )
  )
);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  amount_limit numeric(14,2) not null check (amount_limit > 0),
  period text not null default 'MONTHLY' check (period in ('MONTHLY')),
  start_date date not null,
  end_date date not null,
  category_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Satu periode = satu bulan kalender penuh.
  check (extract(day from start_date) = 1),
  check (end_date = (start_date + interval '1 month' - interval '1 day')::date),

  -- Satu budget per kategori per periode (keputusan #5).
  -- end_date sudah ditentukan start_date oleh check di atas, jadi tidak ikut dikunci.
  unique (user_id, category_id, start_date)
);

-- Category may be either system-owned (user_id NULL) or owned by this user.
-- A trigger validates that ownership and category type match the transaction.
create or replace function public.validate_transaction_category()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_category_user_id uuid;
  v_category_type public.category_type;
begin
  if new.type = 'TRANSFER' then
    if new.category_id is not null then
      raise exception 'Transfer cannot have a category';
    end if;
    return new;
  end if;

  if new.category_id is null then
    return new;
  end if;

  select c.user_id, c.type
    into v_category_user_id, v_category_type
  from public.categories c
  where c.id = new.category_id
    and (c.user_id = new.user_id or c.is_system = true);

  if not found then
    raise exception 'Category not found or not accessible';
  end if;

  if v_category_type::text <> new.type::text then
    raise exception 'Category type does not match transaction type';
  end if;

  return new;
end;
$$;

create trigger transactions_validate_category
before insert or update on public.transactions
for each row execute function public.validate_transaction_category();

-- Budget hanya boleh menunjuk kategori EXPENSE yang dapat diakses pemiliknya.
create or replace function public.validate_budget_category()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_category_type public.category_type;
begin
  select c.type
    into v_category_type
  from public.categories c
  where c.id = new.category_id
    and (c.user_id = new.user_id or c.is_system = true);

  if not found then
    raise exception 'Category not found or not accessible';
  end if;

  if v_category_type <> 'EXPENSE' then
    raise exception 'Budget category must be an expense category';
  end if;

  return new;
end;
$$;

create trigger budgets_validate_category
before insert or update on public.budgets
for each row execute function public.validate_budget_category();

-- Indexes for the most common user-scoped list and report queries.
create index wallets_user_id_idx on public.wallets(user_id);
create index categories_user_id_type_idx on public.categories(user_id, type);
create index transactions_user_date_idx
  on public.transactions(user_id, transaction_date desc)
  where deleted_at is null;
create index transactions_user_wallet_date_idx
  on public.transactions(user_id, wallet_id, transaction_date desc)
  where deleted_at is null;
create index transactions_user_type_date_idx
  on public.transactions(user_id, type, transaction_date desc)
  where deleted_at is null;
create index transactions_from_wallet_idx on public.transactions(from_wallet_id);
create index transactions_to_wallet_idx on public.transactions(to_wallet_id);
create index budgets_user_period_idx on public.budgets(user_id, start_date, end_date);

-- updated_at triggers
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger wallets_set_updated_at before update on public.wallets
for each row execute function public.set_updated_at();
create trigger categories_set_updated_at before update on public.categories
for each row execute function public.set_updated_at();
create trigger transactions_set_updated_at before update on public.transactions
for each row execute function public.set_updated_at();
create trigger budgets_set_updated_at before update on public.budgets
for each row execute function public.set_updated_at();

-- Create an application profile when a new Auth user is registered.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
```

### Catatan penting terhadap migration

- Foreign key komposit pada wallet memastikan transaksi tidak dapat menunjuk wallet milik user lain.
- Validasi kategori di atas memeriksa kategori sistem atau kategori milik user. Tetap buat policy RLS kategori dengan benar.
- Untuk tabel `transactions`, validasi kategori dilakukan dengan trigger. Tambahkan constraint/policy tambahan bila aturan kategori berubah.
- Penghapusan transaksi dijalankan sebagai `update` yang mengisi `deleted_at`, sehingga policy yang berlaku adalah `transaction_update_own`, bukan `transaction_delete_own`. Policy `for delete` tetap ada untuk pembersihan administratif dan tidak dipakai alur aplikasi.
- Jika menggunakan enum PostgreSQL, perubahan nilai enum perlu dikelola melalui migration baru.
- Uji trigger pembuatan profile untuk signup email dan Google OAuth.
- Jangan mengeksekusi SQL baseline ini langsung ke database production tanpa review, backup, dan pengujian.

## 6. Row Level Security (RLS)

RLS wajib diaktifkan pada semua tabel yang berisi data privat. Contoh policy dasar untuk tabel P0:

```sql
alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

create policy "profile_select_own"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

create policy "profile_update_own"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "wallet_select_own"
on public.wallets for select to authenticated
using (user_id = (select auth.uid()));

create policy "wallet_insert_own"
on public.wallets for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "wallet_update_own"
on public.wallets for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "wallet_delete_own"
on public.wallets for delete to authenticated
using (user_id = (select auth.uid()));

create policy "category_select_accessible"
on public.categories for select to authenticated
using (is_system = true or user_id = (select auth.uid()));

create policy "category_insert_own"
on public.categories for insert to authenticated
with check (is_system = false and user_id = (select auth.uid()));

create policy "category_update_own"
on public.categories for update to authenticated
using (is_system = false and user_id = (select auth.uid()))
with check (is_system = false and user_id = (select auth.uid()));

create policy "category_delete_own"
on public.categories for delete to authenticated
using (is_system = false and user_id = (select auth.uid()));

create policy "transaction_select_own"
on public.transactions for select to authenticated
using (user_id = (select auth.uid()));

create policy "transaction_insert_own"
on public.transactions for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "transaction_update_own"
on public.transactions for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "transaction_delete_own"
on public.transactions for delete to authenticated
using (user_id = (select auth.uid()));

create policy "budget_select_own"
on public.budgets for select to authenticated
using (user_id = (select auth.uid()));

create policy "budget_insert_own"
on public.budgets for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "budget_update_own"
on public.budgets for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "budget_delete_own"
on public.budgets for delete to authenticated
using (user_id = (select auth.uid()));
```

Jangan lupa:
- Grant akses tabel sesuai role yang digunakan Supabase.
- Aktifkan RLS juga untuk tabel P1 saat tabel tersebut dibuat.
- Buat policy untuk semua operasi yang memang diperlukan; tanpa policy, akses `authenticated` akan tertolak ketika RLS aktif.
- Jangan membuat policy `anon` untuk data keuangan privat.
- RLS tidak menggantikan validasi input dan business logic di server.
- Uji bahwa User A tidak bisa membaca, menambah, mengubah, atau menghapus data User B.

## 7. Query dan View Perhitungan Saldo

Jangan menyimpan saldo berjalan di kolom wallet pada MVP. Hitung saldo dari transaksi agar tidak ada dua sumber kebenaran.

Contoh query saldo untuk seluruh wallet milik pengguna aktif:

```sql
select
  w.id,
  w.name,
  w.currency,
  w.opening_balance
    + coalesce(sum(
        case
          when t.type = 'INCOME' and t.wallet_id = w.id then t.amount
          when t.type = 'EXPENSE' and t.wallet_id = w.id then -t.amount
          when t.type = 'TRANSFER' and t.from_wallet_id = w.id then -t.amount
          when t.type = 'TRANSFER' and t.to_wallet_id = w.id then t.amount
          else 0
        end
      ), 0) as current_balance
from public.wallets w
left join public.transactions t
  on t.user_id = w.user_id
  and t.deleted_at is null
  and (
    t.wallet_id = w.id
    or t.from_wallet_id = w.id
    or t.to_wallet_id = w.id
  )
where w.user_id = auth.uid()
group by w.id, w.name, w.currency, w.opening_balance
order by w.name;
```

Untuk dashboard periode tertentu:
- Income: `type = 'INCOME'` dan tanggal berada dalam periode.
- Expense: `type = 'EXPENSE'` dan tanggal berada dalam periode.
- Net cash flow: income dikurangi expense.
- Transfer tidak masuk agregasi income/expense.
- Semua agregasi menyaring `deleted_at is null`.
- Batas periode dihitung memakai timezone bisnis `Asia/Jakarta`, bukan UTC maupun timezone browser.
- Gunakan batas tanggal inklusif dan konsisten untuk semua widget dashboard.

Jika performa menjadi masalah, pertimbangkan view/materialized view atau fungsi database setelah query dan pola akses nyata diukur. Jangan menambah cache saldo sebelum strategi invalidasi dan konsistensinya jelas.

## 8. Strategi Operasi Transfer

Transfer harus tetap satu transaksi bisnis. Pada MVP, operasi insert/update/delete transfer sebaiknya dilakukan melalui PostgreSQL function/RPC atau mekanisme transaksi database yang menjamin satu operasi atomik.

Persyaratan fungsi transfer:
1. Memastikan user sudah terautentikasi.
2. Memastikan kedua wallet dimiliki user yang sama.
3. Memastikan wallet asal dan tujuan berbeda.
4. Memastikan nominal lebih besar dari nol.
5. Menulis satu record `TRANSFER`.
6. Menghindari perubahan parsial jika operasi gagal.

Jangan melakukan dua insert terpisah dari browser untuk mensimulasikan transfer. Karena saldo dihitung dari ledger transaksi, satu record transfer akan menghasilkan pengurangan dan penambahan saldo secara konsisten.

## 9. Aturan Penghapusan dan Integritas

- Hapus akun melalui alur penghapusan akun yang terkontrol; foreign key `ON DELETE CASCADE` menghapus data terkait.
- Wallet yang sudah digunakan transaksi sebaiknya diarsipkan.
- Kategori yang sudah digunakan transaksi tidak boleh dihapus tanpa kebijakan penggantian kategori atau penanganan histori.
- Transaksi yang dihapus harus memperbarui hasil perhitungan saldo, dashboard, budget, dan laporan secara otomatis karena semua dihitung dari data transaksi.
- Jangan menghapus transaksi hanya karena wallet diarsipkan.
- Semua operasi harus memiliki pemeriksaan ownership dan constraint database.

## 10. Pemetaan Prioritas

| Tabel | Prioritas | Keterangan |
|---|---|---|
| `profiles` | P0 | Profil aplikasi |
| `wallets` | P0 | Dompet dan saldo awal |
| `categories` | P0 | Kategori income/expense |
| `transactions` | P0 | Income, expense, transfer |
| `budgets` | P0 | Anggaran |
| `savings_goals` | P1 | Target tabungan |
| `recurring_transactions` | P1 | Jadwal transaksi |
| `notifications` | P1 | Notifikasi |
| `user_preferences` | P1 | Preferensi pengguna |

## 11. Seed Data

Seed data sebaiknya hanya berisi kategori sistem umum. Jangan memasukkan data pribadi atau contoh transaksi yang akan terlihat pada akun pengguna sebenarnya.

Contoh kategori sistem:

| Nama | Jenis |
|---|---|
| Gaji | `INCOME` |
| Bonus | `INCOME` |
| Usaha | `INCOME` |
| Makanan | `EXPENSE` |
| Transportasi | `EXPENSE` |
| Tagihan | `EXPENSE` |
| Belanja | `EXPENSE` |
| Kesehatan | `EXPENSE` |
| Hiburan | `EXPENSE` |
| Pendidikan | `EXPENSE` |

Masukkan kategori sistem dengan `user_id = NULL` dan `is_system = true`.

## 12. Testing Checklist

### Schema dan constraint
- [ ] Nominal nol atau negatif ditolak.
- [ ] Nama wallet/kategori kosong ditolak.
- [ ] Tipe kategori harus cocok dengan jenis transaksi.
- [ ] Transfer tanpa wallet asal/tujuan ditolak.
- [ ] Transfer dengan wallet asal dan tujuan yang sama ditolak.
- [ ] Transaksi tidak dapat memakai wallet user lain.
- [ ] Budget dengan tanggal akhir sebelum tanggal mulai ditolak.

### RLS dan authorization
- [ ] User anonim tidak dapat membaca data keuangan.
- [ ] User A hanya dapat membaca data miliknya.
- [ ] User A tidak dapat insert dengan `user_id` User B.
- [ ] User A tidak dapat mengubah atau menghapus data User B.
- [ ] Kategori sistem dapat dibaca tetapi tidak dapat diubah user.
- [ ] Kategori pribadi hanya dapat dikelola pemiliknya.

### Perhitungan
- [ ] Income menambah saldo wallet.
- [ ] Expense mengurangi saldo wallet.
- [ ] Transfer mengurangi wallet asal dan menambah wallet tujuan.
- [ ] Transfer tidak mengubah total saldo gabungan.
- [ ] Transfer tidak masuk total income/expense.
- [ ] Mengubah atau menghapus transaksi memperbarui hasil saldo dan laporan.
- [ ] Dashboard dan laporan memakai batas periode yang konsisten.

### Authentication
- [ ] Signup email membuat row `profiles`.
- [ ] Login email/password berfungsi.
- [ ] Login Google membuat/menggunakan row `profiles`.
- [ ] Logout mengakhiri sesi.
- [ ] Reset password mengikuti alur Supabase Auth.

## 13. Hal yang Perlu Diputuskan Sebelum Production

Seluruh keputusan terbuka proyek ini dikonsolidasikan ke satu tabel di `05_DATABASE/BUSINESS_LOGIC.md` §19, lengkap dengan tahap roadmap yang diblokir dan rekomendasi default. Jangan menambah daftar keputusan terbuka di dokumen ini — tambahkan ke tabel tersebut.

## 14. Referensi Teknis

- Supabase Database: https://supabase.com/docs/guides/database
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase CLI migrations: https://supabase.com/docs/guides/cli/local-development
- Supabase Auth: https://supabase.com/docs/guides/auth
- PostgreSQL constraints: https://www.postgresql.org/docs/current/ddl-constraints.html
