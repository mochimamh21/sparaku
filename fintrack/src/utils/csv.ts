// Pembuat CSV dengan proteksi formula injection (BUSINESS_LOGIC §11): sel teks
// yang diawali = + - @ (atau tab/CR) dinetralkan dengan prefix kutip tunggal,
// lalu di-escape bila memuat kutip/koma/baris. Angka dibiarkan apa adanya agar
// terbaca numerik di spreadsheet.
function cell(v: string | number): string {
  if (typeof v === "number") return String(v);
  let s = v ?? "";
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/[",\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return s;
}

export function toCsv(rows: (string | number)[][]): string {
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}
