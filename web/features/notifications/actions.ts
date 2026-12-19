"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/shared/api/server";

// "Mark all as read": the page loads again without the blue backgrounds
export async function readAll() {
  await api("/api/notifications/read-all", { method: "PUT" });
  revalidatePath("/notifications");
}

// the badge asks this every 10 seconds (the browser can't call the API itself: the token is in an httpOnly cookie)
export async function unreadCount() {
  const data = await api<{ unread: number }>("/api/notifications/unread");
  return data.unread;
}

// "Delete notification" in a row's "…" menu
export async function deleteNotification(id: number) {
  await api(`/api/notifications/${id}`, { method: "DELETE" });
  revalidatePath("/notifications");
}
