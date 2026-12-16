# FinTrack — Database ERD

**Versi:** 1.0  
**Status:** Draft implementasi MVP  
**Sumber utama kolom dan aturan:** `DATABASE_DESIGN.md`

Dokumen ini memvisualisasikan relasi tabel inti. Detail tipe data, constraint, dan definisi kolom tetap mengacu pada `DATABASE_DESIGN.md`. Diagram sengaja memisahkan tabel MVP dari tabel fitur lanjutan.

## 1. ERD inti MVP

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : has
    AUTH_USERS ||--o{ WALLETS : owns
    AUTH_USERS ||--o{ CATEGORIES : creates
    AUTH_USERS ||--o{ TRANSACTIONS : records
    AUTH_USERS ||--o{ BUDGETS : defines

    WALLETS ||--o{ TRANSACTIONS : wallet_id
    WALLETS ||--o{ TRANSACTIONS : from_wallet_id
    WALLETS ||--o{ TRANSACTIONS : to_wallet_id
    CATEGORIES ||--o{ TRANSACTIONS : categorizes
    CATEGORIES ||--o{ BUDGETS : scopes
    WALLETS ||--o{ BUDGETS : scopes

    AUTH_USERS {
        uuid id PK
    }
    PROFILES {
        uuid id PK,FK
        text full_name
        text avatar_url
        timestamptz created_at
        timestamptz updated_at
    }
    WALLETS {
        uuid id PK
        uuid user_id FK
        text name
        text type
        char currency
        numeric opening_balance
        boolean is_archived
    }
    CATEGORIES {
        uuid id PK
        uuid user_id FK
        text name
        text type
        boolean is_system
    }
    TRANSACTIONS {
        uuid id PK
        uuid user_id FK
        text type
        numeric amount
        date transaction_date
        uuid wallet_id FK
        uuid from_wallet_id FK
        uuid to_wallet_id FK
        uuid category_id FK
    }
    BUDGETS {
        uuid id PK
        uuid user_id FK
        text name
        numeric amount_limit
        text period
        date start_date
        date end_date
        uuid category_id FK
        uuid wallet_id FK
    }
```

## 2. Cara membaca relasi transaksi

Tabel `transactions` mempunyai tiga relasi potensial ke `wallets`:
- `wallet_id`: wallet untuk income atau expense.
- `from_wallet_id`: wallet sumber untuk transfer.
- `to_wallet_id`: wallet tujuan untuk transfer.

Kombinasi kolom wajib ditentukan oleh `type`:
- `INCOME` / `EXPENSE`: `wallet_id` wajib; dua kolom transfer harus NULL.
- `TRANSFER`: `from_wallet_id` dan `to_wallet_id` wajib; `wallet_id` dan `category_id` harus NULL.

Gunakan CHECK constraint untuk bentuk record dan validasi kepemilikan lintas tabel melalui mekanisme database yang sesuai. Jangan mengandalkan UI untuk integritas relasi.

## 3. Batas kepemilikan

- `profiles.id` mengacu ke `auth.users.id`.
- Tabel privat menggunakan `user_id`.
- Kategori sistem dapat menggunakan `user_id = NULL`; kategori pribadi memakai `user_id` pemilik.
- Relasi transaksi dan budget harus memastikan semua entitas privat yang dirujuk dimiliki user yang sama.
- RLS harus diterapkan dan diuji pada semua tabel privat.

## 4. Tabel fitur lanjutan

`savings_goals`, `recurring_transactions`, `notifications`, dan `user_preferences` tidak menjadi dependensi rilis MVP kecuali sudah diputuskan masuk scope. ERD lengkapnya mengikuti revisi `DATABASE_DESIGN.md` ketika fitur tersebut mulai dikerjakan.

## 5. Catatan implementasi

1. Diagram bukan pengganti migration SQL.
2. Nama dan nullable-ness kolom harus mengikuti schema final yang disepakati.
3. Tambahkan index untuk foreign key dan pola query yang sering dipakai setelah memeriksa query aktual.
4. Setiap perubahan schema harus dibuat sebagai migration baru, bukan edit migration yang sudah diterapkan di environment bersama.
