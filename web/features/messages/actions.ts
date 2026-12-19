"use server";

import { api } from "@/shared/api/server";
import type { Chat, Connection, Conversation, Message } from "@/shared/api/types";

// The chat asks these every 4 seconds. They are server actions because the browser can't call
// the API itself: the token is in an httpOnly cookie that only the Next.js server can read.

export async function loadMessages(userId: number) {
  return api<Chat>(`/api/conversations/${userId}/messages`);
}

export async function loadConversations() {
  return api<Conversation[]>("/api/conversations");
}

// the saved message, or the API's error text ("You can only message your connections").
// imageUrl: a photo picked on the computer, already made smaller in the browser
export async function sendMessage(userId: number, text: string, imageUrl = ""): Promise<{ message?: Message; error?: string }> {
  try {
    return { message: await api<Message>(`/api/conversations/${userId}/messages`, { method: "POST", body: { text, imageUrl } }) };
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
