<div align="center">

# 💚 Sparáku

**Aplikasi web pengelola keuangan pribadi — sederhana, cepat, aman.**
**A simple, fast, and secure personal finance web app.**

[Bahasa Indonesia](#-bahasa-indonesia) · [English](#-english) · [🌐 Live Demo](https://sparaku.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-green)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8)

</div>

> Kode aplikasi ada di folder [`fintrack/`](fintrack). · The app source lives in [`fintrack/`](fintrack).

---

## 📸 Tangkapan Layar · Screenshots

| Dashboard | Transaksi · Transactions |
|---|---|
| ![Dashboard](fintrack/docs/screenshots/dashboard.png) | ![Transactions](fintrack/docs/screenshots/transactions.png) |

| Wallet | Target Tabungan · Savings |
|---|---|
| ![Wallets](fintrack/docs/screenshots/wallets.png) | ![Savings](fintrack/docs/screenshots/savings.png) |

| Kategori · Categories | Budget |
|---|---|
| ![Categories](fintrack/docs/screenshots/categories.png) | ![Budgets](fintrack/docs/screenshots/budgets.png) |

| Laporan · Reports | Login |
|---|---|
| ![Reports](fintrack/docs/screenshots/reports.png) | ![Login](fintrack/docs/screenshots/login.png) |

---

## 🇮🇩 Bahasa Indonesia

### Apa itu Sparáku?
**Sparáku** adalah aplikasi web untuk mencatat dan mengelola keuangan pribadi dalam Rupiah (IDR). Dibuat untuk pengguna Indonesia: antarmuka Bahasa Indonesia, zona waktu Asia/Jakarta, dan desain Material 3 yang bersih.

### Untuk apa (tujuan & fungsi)
Membantu kamu tahu **ke mana uangmu pergi**: catat pemasukan/pengeluaran, pantau saldo tiap dompet, atur anggaran bulanan, dan kejar target tabungan — semua di satu tempat.

### Kemampuan utama
- 🔐 **Autentikasi** — daftar/masuk via email+password atau **Google**.
- 🏦 **Multi-wallet** — kelola banyak dompet (tunai, rekening bank, e-wallet, lainnya) dengan saldo masing-masing.
- 💸 **Transaksi** — catat pemasukan, pengeluaran, dan transfer antar-dompet; cari & filter.
- 🏷️ **Kategori** — kategori bawaan sistem + kategori buatan sendiri.
- 📊 **Dashboard** — total saldo, ringkasan pemasukan/pengeluaran, grafik arus kas, transaksi terbaru.
- 🎯 **Target Tabungan** — buat target, catat kontribusi, lihat progres.
- 📈 **Anggaran (Budget)** — batas pengeluaran bulanan per kategori.
- 📄 **Laporan** — rincian pengeluaran per kategori + **ekspor CSV**.
- 🔔 **Notifikasi pintar** — peringatan otomatis saat budget mendekati/melewati batas & target tabungan tercapai (dihitung dari data).
- 🧭 **Onboarding** — pengguna baru dipandu membuat dompet pertama.
- ⚙️ **Pengaturan** — ubah profil, kata sandi, dan info akun.
- ♿ **Aksesibilitas** — kontras warna lolos WCAG AA, fokus keyboard, dukungan pembaca layar.

### Teknologi
Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Postgres + Auth + Row Level Security) · pnpm · deploy di Vercel.

### Keamanan
Setiap pengguna hanya bisa mengakses datanya sendiri lewat **Row Level Security (RLS)** di database. Aplikasi hanya memakai *anon key* yang aman untuk klien.

### Menjalankan secara lokal
```bash
cd fintrack
pnpm install

# buat fintrack/.env.local berisi:
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...

pnpm dev        # jalan di http://localhost:3000
```
Terapkan migrasi database dari `fintrack/supabase/migrations/` secara berurutan (lewat Supabase SQL Editor atau CLI).

Perintah lain: `pnpm build` (build produksi) · `pnpm test` (self-check) · `pnpm lint`.

### Roadmap
- 🤖 Bot Telegram untuk mencatat transaksi langsung dari chat (dalam perencanaan).
- 👤 Panel admin (read-only) untuk melihat daftar pengguna.

---

## 🇬🇧 English

### What is Sparáku?
**Sparáku** is a web app for tracking and managing personal finances in Indonesian Rupiah (IDR). Built for Indonesian users: Bahasa Indonesia UI, Asia/Jakarta timezone, and a clean Material 3 design.

### What it's for (purpose & function)
It helps you see **where your money goes**: record income/expenses, track each wallet's balance, set monthly budgets, and reach savings goals — all in one place.

### Key capabilities
- 🔐 **Authentication** — sign up / sign in via email+password or **Google**.
- 🏦 **Multi-wallet** — manage multiple wallets (cash, bank, e-wallet, other), each with its own balance.
- 💸 **Transactions** — record income, expenses, and transfers between wallets; search & filter.
- 🏷️ **Categories** — built-in system categories plus your own.
- 📊 **Dashboard** — total balance, income/expense summary, cash-flow chart, recent transactions.
- 🎯 **Savings goals** — create goals, log contributions, track progress.
- 📈 **Budgets** — monthly spending limits per category.
- 📄 **Reports** — expense breakdown by category + **CSV export**.
- 🔔 **Smart notifications** — automatic alerts when budgets near/exceed limits and goals are reached (derived from your data).
- 🧭 **Onboarding** — new users are guided to create their first wallet.
- ⚙️ **Settings** — update profile, password, and account info.
- ♿ **Accessibility** — WCAG AA color contrast, keyboard focus, screen-reader support.

### Tech stack
Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Postgres + Auth + Row Level Security) · pnpm · deployed on Vercel.

### Security
Each user can only access their own data through database **Row Level Security (RLS)**. The app uses only the client-safe *anon key*.

### Run locally
```bash
cd fintrack
pnpm install

# create fintrack/.env.local with:
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...

pnpm dev        # runs at http://localhost:3000
```
Apply the database migrations in `fintrack/supabase/migrations/` in order (via the Supabase SQL Editor or CLI).

Other commands: `pnpm build` (production build) · `pnpm test` (self-checks) · `pnpm lint`.

### Roadmap
- 🤖 Telegram bot to log transactions straight from chat (planned).
- 👤 Read-only admin panel to view the user list.

---

<div align="center">
Dibuat dengan 💚 memakai Next.js & Supabase · Built with 💚 using Next.js & Supabase
</div>
