import {
  Banknote,
  Briefcase,
  Car,
  Coffee,
  Film,
  Gift,
  Heart,
  Home,
  PiggyBank,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Tag,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react";

// Set ikon kategori terkurasi (satu keluarga Lucide, ICONOGRAPHY §2).
// Kunci = string yang disimpan di Category.icon; dipakai form & daftar.
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  tag: Tag,
  banknote: Banknote,
  gift: Gift,
  briefcase: Briefcase,
  utensils: Utensils,
  coffee: Coffee,
  car: Car,
  receipt: Receipt,
  "shopping-bag": ShoppingBag,
  film: Film,
  home: Home,
  heart: Heart,
  wallet: Wallet,
  "piggy-bank": PiggyBank,
  "plus-circle": PlusCircle,
};

export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICONS);

// Palet warna kategori (hex; disimpan di Category.color). Dari token DESIGN_SYSTEM.
export const CATEGORY_COLORS = [
  "#16a36a",
  "#2563eb",
  "#f59e0b",
  "#f97316",
  "#dc2626",
  "#0ea5e9",
  "#8b5cf6",
  "#64748b",
];

export const DEFAULT_ICON = "tag";
export const DEFAULT_COLOR = "#64748b";

export function iconFor(name: string | null): LucideIcon {
  return (name && CATEGORY_ICONS[name]) || Tag;
}
