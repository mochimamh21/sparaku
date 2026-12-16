// Formatter terpusat (FRONTEND_COMPONENT_ARCHITECTURE §7: satu Intl.NumberFormat
// agar konsisten di semua halaman). Mata uang MVP: IDR, tanpa desimal.
const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatIDR(amount: number): string {
  return idrFormatter.format(amount);
}

// Versi ringkas untuk label chart yang sempit: "Rp2,4jt", "Rp350rb".
// shortcut: dibulatkan, hanya untuk label visual — angka pasti pakai formatIDR.
export function formatIDRCompact(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const a = Math.abs(amount);
  if (a >= 1_000_000) {
    const jt = a / 1_000_000;
    return `${sign}Rp${(a >= 10_000_000 ? Math.round(jt) : jt.toFixed(1).replace(".", ",").replace(",0", ""))}jt`;
  }
  if (a >= 1_000) return `${sign}Rp${Math.round(a / 1_000)}rb`;
  return `${sign}Rp${a}`;
}
