"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";

// lists, counters and buttons on several pages change together (network, profile, feed sidebar)
function refreshPages() {
  revalidatePath("/", "layout");
}

// Connect: null when sent, or the API's message ("Request already sent") to show under the button
export async function sendRequest(userId: number): Promise<string | null> {
  try {
    await api(`/api/connections/${userId}`, { method: "POST" });
  } catch (error) {
    if (error instanceof ApiError) return error.message;
    throw error;
  }
  refreshPages();
  return null;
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
