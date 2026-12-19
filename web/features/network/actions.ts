"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";
import type { Connection } from "@/shared/api/types";

function refreshPages() {
  revalidatePath("/", "layout");
}

export async function sendRequest(userId: number): Promise<{ id?: number; error?: string }> {
  try {
    const request = await api<Connection>(`/api/connections/${userId}`, { method: "POST" });
    refreshPages();
    return { id: request.id };
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
}

export async function acceptRequest(connectionId: number) {
  await api(`/api/connections/${connectionId}/accept`, { method: "PUT" });
  refreshPages();
}

export async function declineRequest(connectionId: number) {
  await api(`/api/connections/${connectionId}/decline`, { method: "PUT" });
  refreshPages();
}

export async function removeConnection(connectionId: number) {
  await api(`/api/connections/${connectionId}`, { method: "DELETE" });
  refreshPages();
}

export async function toggleFollow(userId: number) {
  const result = await api<{ following: boolean }>(`/api/follows/${userId}`, { method: "POST" });
  revalidatePath("/network");
  return result.following;
}
