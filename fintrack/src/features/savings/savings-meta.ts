// Pilihan ikon Asset untuk target tabungan. Nilai = path di /public.
export const SAVINGS_ICONS: string[] = [
  "/assets/icons/21_target_keuangan.png",
  "/assets/icons/22_dana_darurat.png",
  "/assets/icons/18_tabungan.png",
  "/assets/icons/23_progress_tabungan.png",
  "/assets/icons/07_analitik.png",
  "/assets/icons/51_langganan.png",
];

export const DEFAULT_SAVINGS_ICON = SAVINGS_ICONS[0];

// Ikon valid atau fallback ke default (data lama / null).
export function savingsIcon(icon: string | null): string {
  return icon && SAVINGS_ICONS.includes(icon) ? icon : DEFAULT_SAVINGS_ICON;
}
