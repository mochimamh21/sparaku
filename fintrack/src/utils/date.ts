// Tanggal bisnis memakai timezone Asia/Jakarta (keputusan #2). "Hari ini" dan
// batas periode dihitung di zona ini, bukan UTC maupun timezone browser.
const TZ = "Asia/Jakarta";
const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const BULAN_SINGKAT = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const pad = (n: number) => String(n).padStart(2, "0");

function jakartaParts(d = new Date()): { y: number; m: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { y: get("year"), m: get("month"), day: get("day") };
}

export function currentMonthRange(): { start: string; end: string; label: string } {
  const { y, m } = jakartaParts();
  const lastDay = new Date(y, m, 0).getDate(); // new Date(y, m, 0) = hari terakhir bulan m (1-based)
  return {
    start: `${y}-${pad(m)}-01`,
    end: `${y}-${pad(m)}-${pad(lastDay)}`,
    label: `${BULAN[m - 1]} ${y}`,
  };
}

// Dipakai seed dummy: tanggal relatif terhadap bulan Jakarta sekarang, agar
// ringkasan "bulan ini" selalu terisi tak peduli kapan dijalankan.
export function isoMonthsAgo(months: number, day: number): string {
  const { y, m } = jakartaParts();
  const d = new Date(y, m - 1 - months, day);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// n bulan terakhir (termasuk bulan ini), lama → baru. Untuk seri arus kas.
export function lastMonths(
  n: number,
): { start: string; end: string; label: string; short: string }[] {
  const { y, m } = jakartaParts();
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    const yy = d.getFullYear();
    const mm = d.getMonth() + 1;
    const lastDay = new Date(yy, mm, 0).getDate();
    out.push({
      start: `${yy}-${pad(mm)}-01`,
      end: `${yy}-${pad(mm)}-${pad(lastDay)}`,
      label: `${BULAN[mm - 1]} ${yy}`,
      short: BULAN_SINGKAT[mm - 1],
    });
  }
  return out;
}

// Batas bulan kalender penuh dari "YYYY-MM" (budget: start tgl 1, end hari terakhir).
export function monthBounds(ym: string): { start: string; end: string } {
  const [y, m] = ym.split("-").map(Number);
  const last = new Date(y, m, 0).getDate();
  return { start: `${ym}-01`, end: `${ym}-${pad(last)}` };
}

// Hari ini dalam zona Jakarta (default form transaksi baru).
export function todayJakarta(): string {
  const { y, m, day } = jakartaParts();
  return `${y}-${pad(m)}-${pad(day)}`;
}

// "2026-12-16" -> "16 Des 2026" untuk tampilan.
export function formatTanggal(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${BULAN_SINGKAT[m - 1]} ${y}`;
}
