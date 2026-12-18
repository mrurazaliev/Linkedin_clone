"use server";

import { api } from "@/shared/api/server";
import type { Chat, Conversation, Message } from "@/shared/api/types";

// The chat asks these every 4 seconds. They are server actions because the browser can't call
// the API itself: the token is in an httpOnly cookie that only the Next.js server can read.

export async function loadMessages(userId: number) {
  return api<Chat>(`/api/conversations/${userId}/messages`);
}

export async function loadConversations() {
  return api<Conversation[]>("/api/conversations");
}

// the saved message, or the API's error text ("You can only message your connections")
export async function sendMessage(userId: number, text: string): Promise<{ message?: Message; error?: string }> {
  try {
    return { message: await api<Message>(`/api/conversations/${userId}/messages`, { method: "POST", body: { text } }) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Couldn't send the message" };
  }
}
