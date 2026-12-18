import { MarkAllRead, NotificationItem } from "@/features/notifications";
import { api } from "@/shared/api/server";
import type { Notification } from "@/shared/api/types";
import { Card } from "@/shared/ui/card";

// all my notifications, newest first; unread ones stay blue until "Mark all as read"
export default async function NotificationsPage() {
  const { items, unread } = await api<{ items: Notification[]; unread: number }>("/api/notifications");

  return (
    <Card className="mx-auto max-w-[555px] overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <h1 className="text-base font-semibold">
          Notifications {unread > 0 && <span className="text-muted-foreground">({unread} new)</span>}
        </h1>
        {unread > 0 && <MarkAllRead />}
      </div>
      {items.length === 0 ? (
        <p className="p-6 text-center text-muted-foreground">No notifications yet. Likes, comments and invitations show up here.</p>
      ) : (
        <ul className="divide-y">
          {items.map((item) => <NotificationItem key={item.id} item={item} />)}
        </ul>
      )}
    </Card>
  );
}
