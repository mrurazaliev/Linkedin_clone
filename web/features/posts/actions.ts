"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";
import type { Comment, Connection, FormState, Poll, Post, Reaction } from "@/shared/api/types";

// the form's text fields as a plain object: what we send and what we show again on an error
function formValues(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) if (typeof value === "string") values[key] = value;
  return values;
}

// send a form to the API: null when it worked, or the errors to show under the fields
async function sendForm(path: string, method: string, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    await api(path, { method, body: values });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return { message: error.message, errors: error.errors, values };
  }
  // the page loads the posts again, so a new post shows on top without a full reload
  revalidatePath("/feed");
  return null;
}

export async function createPost(_: FormState, formData: FormData) {
  return sendForm("/api/posts", "POST", formData);
}

export async function updatePost(postId: number, _: FormState, formData: FormData) {
  return sendForm(`/api/posts/${postId}`, "PUT", formData);
}

export async function deletePost(postId: number) {
  await api(`/api/posts/${postId}`, { method: "DELETE" });
  revalidatePath("/feed");
}

// like, celebrate, ...: the same one again takes it back (the API decides, see server/src/routes/posts.js)
export async function reactPost(postId: number, type: Reaction) {
  await api(`/api/posts/${postId}/like`, { method: "POST", body: { type } });
  revalidatePath("/feed");
}

// comments are loaded only when "N comments" is clicked
export async function loadComments(postId: number) {
  return api<Comment[]>(`/api/posts/${postId}/comments`);
}

export async function addComment(postId: number, _: FormState, formData: FormData) {
  return sendForm(`/api/posts/${postId}/comments`, "POST", formData);
}

export async function deleteComment(postId: number, commentId: number) {
  await api(`/api/posts/${postId}/comments/${commentId}`, { method: "DELETE" });
  revalidatePath("/feed");
}

// the thumb under a comment: like or unlike; the list keeps its own count, so no page reload
export async function likeComment(postId: number, commentId: number) {
  return api<{ liked: boolean; likesCount: number }>(`/api/posts/${postId}/comments/${commentId}/like`, { method: "POST" });
}

// "Repost": a new post of mine with the original inside it
export async function repostPost(postId: number, text: string) {
  try {
    await api(`/api/posts/${postId}/repost`, { method: "POST", body: { text } });
  } catch (error) {
    if (error instanceof ApiError) return error.message;
    throw error;
  }
  revalidatePath("/feed");
  return null;
}

// "Undo repost": removes my quick repost of this post
export async function undoRepost(postId: number) {
  await api(`/api/posts/${postId}/repost`, { method: "DELETE" });
  revalidatePath("/feed");
}

// "Send": the post's link (and a note) as a message to each chosen connection
export async function sendPost(postId: number, userIds: number[], note: string) {
  // a link inside our site; message-row.tsx turns it into a real link
  const link = `/feed#post-${postId}`;
  const text = note.trim() ? `${note.trim()}\n${link}` : link;
  for (const userId of userIds) {
    await api(`/api/conversations/${userId}/messages`, { method: "POST", body: { text } });
  }
  revalidatePath("/messages");
}

// my connections, for the Send window's list
export async function loadConnections() {
  return api<Connection[]>("/api/connections");
}

// a vote in a poll; the card shows the new numbers without reloading the feed
export async function votePoll(postId: number, optionId: number): Promise<{ poll?: Poll; error?: string }> {
  try {
    const post = await api<Post>(`/api/posts/${postId}/vote`, { method: "POST", body: { optionId } });
    return { poll: post.poll ?? undefined };
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
}
