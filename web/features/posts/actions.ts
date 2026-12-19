"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";
import type { Comment, FormState, Reaction } from "@/shared/api/types";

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
