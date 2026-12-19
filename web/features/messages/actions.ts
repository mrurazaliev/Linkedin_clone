"use server";

import { api } from "@/shared/api/server";
import type { Chat, Connection, Conversation, Message } from "@/shared/api/types";
import { checkForm, messageSchema } from "@/shared/lib/schemas";

// The chat asks these every 4 seconds. They are server actions because the browser can't call
// the API itself: the token is in an httpOnly cookie that only the Next.js server can read.

// after = the id of the newest message the chat already shows: the API sends only the newer ones
export async function loadMessages(userId: number, after = 0) {
  return api<Chat>(`/api/conversations/${userId}/messages?after=${after}`);
}

export async function loadConversations() {
  return api<Conversation[]>("/api/conversations");
}

// the saved message, or the API's error text ("You can only message your connections").
// imageUrl: a photo picked on the computer, already made smaller in the browser; file: any file as a data URL
export async function sendMessage(
  userId: number, text: string, imageUrl = "", file: { url: string; name: string } | null = null,
): Promise<{ message?: Message; error?: string }> {
  const body = { text, imageUrl, fileUrl: file?.url ?? "", fileName: file?.name ?? "" };
  const invalid = checkForm(messageSchema, body);
  if (invalid) return { error: invalid.message };
  try {
    return { message: await api<Message>(`/api/conversations/${userId}/messages`, { method: "POST", body }) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Couldn't send the message" };
  }
}

// ☆ in the chat header: answers whether the chat is starred now
export async function toggleStar(userId: number) {
  const result = await api<{ starred: boolean }>(`/api/conversations/${userId}/star`, { method: "POST" });
  return result.starred;
}

// my connections, for "New message" in the corner box ("Suggested")
export async function loadConnections() {
  return api<Connection[]>("/api/connections");
}
