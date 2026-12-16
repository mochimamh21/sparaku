// Gabung className kondisional tanpa dependensi. Nilai falsy dibuang.
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
