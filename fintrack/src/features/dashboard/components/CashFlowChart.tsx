import { Card } from "@/components/ui/Card";
import type { CashFlowPoint } from "@/types";
import { formatIDR, formatIDRCompact } from "@/utils/format";

// Arus kas bersih per bulan sebagai batang diverging di sekitar garis nol.
// Polaritas dikodekan lewat posisi (atas/bawah nol) + tanda label, bukan warna
// saja — jadi aman untuk buta warna merah-hijau (dataviz: secondary encoding).
// SVG murni, tanpa dependensi; hover memakai <title> bawaan browser.

const SLOT = 60;
const BAR_W = 26;
const H = 200;
const PAD_TOP = 26; // ruang label nilai positif
const PAD_BOTTOM = 40; // ruang label bulan + nilai negatif
const PLOT_H = H - PAD_TOP - PAD_BOTTOM;
const MIN_BAR = 2;

// Batang dengan dua sudut membulat di ujung data (jauh dari garis nol).
function barPath(x: number, y: number, w: number, h: number, up: boolean) {
  const r = Math.min(4, w / 2, h);
  if (up) {
    const b = y + h;
    return `M${x},${b} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${b} Z`;
  }
  const b = y + h;
  return `M${x},${y} L${x + w},${y} L${x + w},${b - r} Q${x + w},${b} ${x + w - r},${b} L${x + r},${b} Q${x},${b} ${x},${b - r} Z`;
}

export function CashFlowChart({ points }: { points: CashFlowPoint[] }) {
  const W = points.length * SLOT;
  const max = Math.max(0, ...points.map((p) => p.net));
  const min = Math.min(0, ...points.map((p) => p.net));
  const range = max - min || 1;
  const zeroY = PAD_TOP + (PLOT_H * max) / range;
  const scaleY = (v: number) => PAD_TOP + (PLOT_H * (max - v)) / range;

  const hasData = points.some((p) => p.net !== 0);

  return (
    <Card>
      <h2 className="text-lg font-bold text-ink">Arus Kas Bersih</h2>
      <p className="mb-2 text-xs text-ink-soft">{points.length} bulan terakhir</p>

      {!hasData ? (
        <p className="py-10 text-center text-sm text-ink-soft">Belum ada data arus kas.</p>
      ) : (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label="Grafik arus kas bersih per bulan"
        >
          {/* garis nol */}
          <line x1={0} y1={zeroY} x2={W} y2={zeroY} className="stroke-border" strokeWidth={1} />

          {points.map((p, i) => {
            const cx = i * SLOT + SLOT / 2;
            const x = cx - BAR_W / 2;
            const up = p.net >= 0;
            const end = scaleY(p.net);
            const rawH = Math.abs(end - zeroY);
            const h = p.net === 0 ? 0 : Math.max(MIN_BAR, rawH);
            const y = up ? zeroY - h : zeroY;
            const fill = up ? "var(--color-income)" : "var(--color-expense)";
            const labelY = up ? y - 8 : y + h + 14;

            return (
              <g key={p.label}>
                {h > 0 && (
                  <path d={barPath(x, y, BAR_W, h, up)} fill={fill}>
                    <title>{`${p.label}: ${formatIDR(p.net)} (masuk ${formatIDR(p.income)}, keluar ${formatIDR(p.expense)})`}</title>
                  </path>
                )}
                <text x={cx} y={labelY} textAnchor="middle" className="fill-ink text-[10px] font-medium">
                  {formatIDRCompact(p.net)}
                </text>
                <text x={cx} y={H - 12} textAnchor="middle" className="fill-ink-soft text-[11px]">
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </Card>
  );
}
