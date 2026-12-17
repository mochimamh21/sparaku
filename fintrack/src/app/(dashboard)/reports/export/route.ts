import { getTransactionsBetween } from "@/lib/data";
import { currentMonthRange } from "@/utils/date";
import { toCsv } from "@/utils/csv";

const TYPE_LABEL = { INCOME: "Pemasukan", EXPENSE: "Pengeluaran", TRANSFER: "Transfer" } as const;
const isDate = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

// Ekspor transaksi pada rentang sebagai CSV (BUSINESS_LOGIC §11). Filter rentang
// sama dengan tampilan laporan; transfer tetap bertipe Transfer dengan wallet
// asal+tujuan, tidak dikonversi jadi income/expense; nominal numerik.
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams; // baca request → handler jalan saat request
  const month = currentMonthRange();
  let start = isDate(sp.get("start")) ?? month.start;
  let end = isDate(sp.get("end")) ?? month.end;
  if (start > end) [start, end] = [end, start];

  const rows = await getTransactionsBetween(start, end);
  const csv = toCsv([
    ["Tanggal", "Tipe", "Kategori", "Wallet", "Wallet Tujuan", "Keterangan", "Nominal"],
    ...rows.map((t) => [
      t.transactionDate,
      TYPE_LABEL[t.type],
      t.categoryName ?? "",
      t.walletName ?? "",
      t.toWalletName ?? "",
      t.description ?? "",
      t.amount,
    ]),
  ]);

  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="fintrack-laporan-${start}_${end}.csv"`,
    },
  });
}
