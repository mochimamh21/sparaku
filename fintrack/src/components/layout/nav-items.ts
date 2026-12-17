export interface NavItem {
  label: string;
  href: string;
  icon: string; // path PNG di /public/assets/icons (ikon Asset)
  // ready=false: halaman belum dibangun; ditampilkan tapi tidak ditautkan.
  ready: boolean;
}

const ICON = "/assets/icons";

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: `${ICON}/03_dashboard_beranda.png`, ready: true },
  { label: "Transaksi", href: "/transactions", icon: `${ICON}/04_transaksi.png`, ready: true },
  { label: "Wallet", href: "/wallets", icon: `${ICON}/05_dompet.png`, ready: true },
  { label: "Kategori", href: "/categories", icon: `${ICON}/19_kategori_transaksi.png`, ready: true },
  { label: "Budget", href: "/budgets", icon: `${ICON}/06_anggaran_budget.png`, ready: true },
  { label: "Target Tabungan", href: "/savings", icon: `${ICON}/21_target_keuangan.png`, ready: false },
  { label: "Laporan", href: "/reports", icon: `${ICON}/08_laporan.png`, ready: true },
  { label: "Pengaturan", href: "/settings", icon: `${ICON}/10_pengaturan.png`, ready: false },
];
