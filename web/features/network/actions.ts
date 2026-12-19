"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";
import type { Connection } from "@/shared/api/types";

// lists, counters and buttons on several pages change together (network, profile, feed sidebar)
function refreshPages() {
  revalidatePath("/", "layout");
}

// Connect: sends a request that stays "pending" until the other person accepts it.
// Returns the new request's id (so the button can withdraw it) or the API's message ("Request already sent")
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

// remove a connection, or take back a request I sent
export async function removeConnection(connectionId: number) {
  await api(`/api/connections/${connectionId}`, { method: "DELETE" });
  refreshPages();
}


// "+ Follow" / "Following" (one way, no approval): answers whether I follow them now
export async function toggleFollow(userId: number) {
  const result = await api<{ following: boolean }>(`/api/follows/${userId}`, { method: "POST" });
  revalidatePath("/network");
  return result.following;
}
