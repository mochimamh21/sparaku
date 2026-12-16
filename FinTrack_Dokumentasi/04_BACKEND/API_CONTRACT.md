# FinTrack — API & Server Action Contract

**Versi:** 1.0  
**Status:** Kontrak konseptual MVP  
**Arsitektur:** Next.js App Router + Server Actions + Supabase

FinTrack tidak memerlukan REST backend terpisah untuk MVP. UI dapat memanggil Server Actions untuk mutasi. Server Components dapat membaca data langsung melalui user-scoped Supabase client. Route Handlers digunakan hanya jika diperlukan untuk integrasi HTTP, webhook, atau callback.

> Nama fungsi di bawah adalah nama kontrak yang disarankan. Developer dapat menyesuaikan penamaan, tetapi input, aturan, dan hasilnya harus konsisten.

## 1. Standar umum

- Semua mutasi membutuhkan sesi pengguna terverifikasi di server.
- `user_id` tidak diterima sebagai sumber otoritatif dari browser; ambil dari `supabase.auth.getUser()`.
- Validasi payload di server sebelum query/mutasi.
- Gunakan user-scoped Supabase client dan RLS.
- Jangan mengembalikan secret, stack trace, atau detail internal database.
- Nominal uang dikirim sebagai string desimal, misalnya `"125000.00"`, untuk menghindari presisi floating point.
- Tanggal bisnis menggunakan format `YYYY-MM-DD`.
- ID menggunakan UUID.

## 2. Format hasil standar

Hasil sukses:

```ts
type ActionSuccess<T> = {
  success: true;
  data: T;
};

type ActionFailure = {
  success: false;
  error: {
    code:
      | "UNAUTHENTICATED"
      | "VALIDATION_ERROR"
      | "NOT_FOUND"
      | "FORBIDDEN"
      | "CONFLICT"
      | "INTERNAL_ERROR";
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
};

type ActionResult<T> = ActionSuccess<T> | ActionFailure;
```

Pesan untuk pengguna harus jelas dan tidak memuat SQL, stack trace, token, atau detail rahasia.

## 3. Kontrak domain

### Wallets
| Action yang disarankan | Input utama | Hasil |
|---|---|---|
| `createWallet` | `name`, `type`, `openingBalance`, `color?`, `icon?` | Wallet baru |
| `updateWallet` | `walletId`, field yang boleh diubah | Wallet terbaru |
| `archiveWallet` | `walletId` | Status arsip |
| `listWallets` | filter opsional | Daftar wallet + saldo hasil hitung |

Saldo tidak boleh dikirim dari client sebagai nilai final yang disimpan. Saldo harus dihitung dari saldo awal dan transaksi.

### Categories
| Action yang disarankan | Input utama | Hasil |
|---|---|---|
| `createCategory` | `name`, `type`, `icon?`, `color?` | Kategori baru |
| `updateCategory` | `categoryId`, field yang boleh diubah | Kategori terbaru |
| `deleteCategory` | `categoryId` | Status operasi |
| `listCategories` | `type?` | Kategori sistem + kategori milik user |

Kategori sistem tidak dapat dimutasi oleh pengguna.

### Transactions
| Action yang disarankan | Input utama | Hasil |
|---|---|---|
| `createTransaction` | `type`, `amount`, `transactionDate`, wallet/category sesuai type, `description?` | Transaksi baru |
| `updateTransaction` | `transactionId`, field yang boleh diubah | Transaksi terbaru |
| `deleteTransaction` | `transactionId` | Status operasi |
| `listTransactions` | filter tanggal, type, wallet, category, pagination | Daftar transaksi |
| `getTransaction` | `transactionId` | Detail transaksi |

### Transfer
| Action yang disarankan | Input utama | Hasil |
|---|---|---|
| `createTransfer` | `fromWalletId`, `toWalletId`, `amount`, `transactionDate`, `description?` | Satu record transfer |

`createTransfer` wajib memanggil database function/RPC yang melakukan validasi kepemilikan dan insert secara atomik. Jangan membuat dua mutasi terpisah dari browser.

### Budgets
| Action yang disarankan | Input utama | Hasil |
|---|---|---|
| `createBudget` | `name`, `amountLimit`, `period`, `startDate`, `endDate`, `categoryId` | Budget baru. `categoryId` wajib (kategori `EXPENSE`); cakupan per wallet tidak ada. `startDate` tanggal 1 dan `endDate` hari terakhir bulan yang sama |
| `updateBudget` | `budgetId`, field yang boleh diubah | Budget terbaru |
| `deleteBudget` | `budgetId` | Status operasi |
| `listBudgets` | periode/filter | Budget + actual + remaining |

Actual dan remaining dihitung dari transaksi expense yang memenuhi cakupan budget.

### Dashboard dan reports
| Query yang disarankan | Input utama | Hasil |
|---|---|---|
| `getDashboardSummary` | `startDate`, `endDate` | Total income, expense, net, saldo wallet, ringkasan |
| `getReportSummary` | `startDate`, `endDate`, filter opsional | Agregat laporan |
| `exportTransactionsCsv` | filter transaksi | CSV milik user aktif |

Transfer tidak masuk ke total income atau expense.

## 4. Validasi minimum

- Nominal harus berupa desimal valid, lebih besar dari nol, dan sesuai batas database.
- `transactionDate`, `startDate`, dan `endDate` harus tanggal valid.
- `endDate >= startDate`.
- Wallet sumber/tujuan berbeda untuk transfer.
- Wallet dan kategori harus dimiliki user aktif atau merupakan kategori sistem yang sesuai.
- Jenis kategori harus cocok dengan jenis transaksi.
- Batasi panjang nama, catatan, dan filter pencarian.
- Pagination harus memiliki batas maksimum.

## 5. Cache dan revalidation

Setelah mutasi sukses, revalidate halaman atau tag data yang terdampak, minimal:
- Dashboard.
- Transactions.
- Wallets.
- Budgets.
- Reports.

Hindari cache bersama untuk data finansial antar-user. Strategi cache harus mempertimbangkan identitas user.

## 6. Contoh payload

Income:

```ts
{
  type: "INCOME",
  amount: "250000.00",
  transactionDate: "2026-12-16",
  walletId: "uuid",
  categoryId: "uuid",
  description: "Gaji"
}
```

Transfer:

```ts
{
  fromWalletId: "uuid-wallet-asal",
  toWalletId: "uuid-wallet-tujuan",
  amount: "50000.00",
  transactionDate: "2026-12-16",
  description: "Pindah dana"
}
```

## 7. Batasan

Dokumen ini bukan spesifikasi OpenAPI karena MVP memakai Server Actions sebagai antarmuka internal. Jika kelak dibuat mobile app atau integrasi eksternal, definisikan Route Handler/API versioning dan OpenAPI terpisah.
