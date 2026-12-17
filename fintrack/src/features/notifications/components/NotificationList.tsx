import { AlertTriangle, AlertCircle, CheckCircle2, Info, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatTanggal } from "@/utils/date";
import { cn } from "@/utils/cn";
import type { AppNotification, NotificationSeverity } from "@/types";

const STYLE: Record<NotificationSeverity, { wrap: string; icon: LucideIcon; iconCls: string }> = {
  danger: { wrap: "border-expense/40 bg-expense/10", icon: AlertTriangle, iconCls: "text-expense" },
  warning: { wrap: "border-warning/40 bg-warning/10", icon: AlertCircle, iconCls: "text-warning" },
  success: { wrap: "border-primary/40 bg-primary-container", icon: CheckCircle2, iconCls: "text-primary" },
  info: { wrap: "border-info/40 bg-info/10", icon: Info, iconCls: "text-info" },
};

export function NotificationList({ items }: { items: AppNotification[] }) {
  if (items.length === 0) {
    return (
      <Card className="py-12 text-center">
        <p className="text-sm text-ink-soft">Tidak ada notifikasi. Semua anggaran dan target dalam kondisi baik.</p>
      </Card>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((n) => {
        const s = STYLE[n.severity];
        const Icon = s.icon;
        return (
          <li
            key={n.id}
            className={cn("flex items-start justify-between gap-4 rounded-card border p-4", s.wrap)}
          >
            <div className="flex items-start gap-3">
              <Icon className={cn("mt-0.5 size-5 shrink-0", s.iconCls)} />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-ink">{n.title}</span>
                <p className="text-sm text-ink-soft">{n.body}</p>
                <span className="mt-1 text-xs text-ink-soft">{formatTanggal(n.at)}</span>
              </div>
            </div>
            {n.unread && (
              <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" aria-label="Belum dibaca" />
            )}
          </li>
        );
      })}
    </ul>
  );
}
