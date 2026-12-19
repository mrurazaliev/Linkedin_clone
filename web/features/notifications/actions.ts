"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/shared/api/server";

export async function readAll() {
  await api("/api/notifications/read-all", { method: "PUT" });
  revalidatePath("/notifications");
}

export async function unreadCount() {
  const data = await api<{ unread: number }>("/api/notifications/unread");
  return data.unread;
}

export async function deleteNotification(id: number) {
  await api(`/api/notifications/${id}`, { method: "DELETE" });
  revalidatePath("/notifications");
}
