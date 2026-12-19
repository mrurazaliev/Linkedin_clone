"use server";

import { api } from "@/shared/api/server";
import type { Chat, Connection, Conversation, Message } from "@/shared/api/types";
import { checkForm, messageSchema } from "@/shared/lib/schemas";

export async function loadMessages(userId: number, after = 0) {
  return api<Chat>(`/api/conversations/${userId}/messages?after=${after}`);
}

export async function loadConversations() {
  return api<Conversation[]>("/api/conversations");
}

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

export async function toggleStar(userId: number) {
  const result = await api<{ starred: boolean }>(`/api/conversations/${userId}/star`, { method: "POST" });
  return result.starred;
}

export async function loadConnections() {
  return api<Connection[]>("/api/connections");
}
