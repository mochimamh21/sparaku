import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PiggyBank,
  Tags,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  // ready=false: halaman belum dibangun di pass ini; ditampilkan tapi tidak ditautkan.
  ready: boolean;
}

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, ready: true },
  { label: "Transaksi", href: "/transactions", icon: ArrowLeftRight, ready: true },
  { label: "Wallet", href: "/wallets", icon: Wallet, ready: true },
  { label: "Kategori", href: "/categories", icon: Tags, ready: false },
  { label: "Budget", href: "/budgets", icon: PiggyBank, ready: false },
  { label: "Laporan", href: "/reports", icon: BarChart3, ready: false },
];
