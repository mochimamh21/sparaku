import { CheckCheck } from "lucide-react";
import { connection } from "next/server";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import { NotificationList } from "@/features/notifications/components/NotificationList";
import { markAllNotificationsReadAction } from "@/features/notifications/actions";
import { getNotifications } from "@/lib/data";

export const instant = false;

export default async function NotificationsPage() {
  await connection();
  const { items, unreadCount } = await getNotifications();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifikasi"
        description={unreadCount > 0 ? `${unreadCount} belum dibaca` : "Semua sudah dibaca"}
        actions={
          items.length > 0 ? (
            <form action={markAllNotificationsReadAction}>
              <Button type="submit" variant="ghost">
                <CheckCheck className="size-4" /> Tandai semua dibaca
              </Button>
            </form>
          ) : undefined
        }
      />
      <NotificationList items={items} />
    </div>
  );
}
