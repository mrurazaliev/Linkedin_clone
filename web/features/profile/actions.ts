"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";
import type { FormState } from "@/shared/api/types";

// the form's text fields as a plain object: what we send and what we show again on an error
function formValues(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) if (typeof value === "string") values[key] = value;
  return values;
}

// the header shows my name and photo too, so refresh every page, not only the profile
function refreshPages() {
  revalidatePath("/", "layout");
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
  refreshPages();
  return null;
}

export async function updateProfile(_: FormState, formData: FormData) {
  return sendForm("/api/users/me", "PUT", formData);
}

// one action for both forms: no id = add a new position, an id = edit that one
export async function saveExperience(expId: number | null, _: FormState, formData: FormData) {
  if (expId) return sendForm(`/api/users/me/experience/${expId}`, "PUT", formData);
  return sendForm("/api/users/me/experience", "POST", formData);
}

export async function deleteExperience(expId: number) {
  await api(`/api/users/me/experience/${expId}`, { method: "DELETE" });
  refreshPages();
}

export async function addEducation(_: FormState, formData: FormData) {
  return sendForm("/api/users/me/education", "POST", formData);
}

export async function deleteEducation(eduId: number) {
  await api(`/api/users/me/education/${eduId}`, { method: "DELETE" });
  refreshPages();
}

export async function addSkill(_: FormState, formData: FormData) {
  return sendForm("/api/users/me/skills", "POST", formData);
}

export async function deleteSkill(skill: string) {
  await api("/api/users/me/skills", { method: "DELETE", body: { skill } });
  refreshPages();
}

export async function addLanguage(_: FormState, formData: FormData) {
  return sendForm("/api/users/me/languages", "POST", formData);
}

export async function deleteLanguage(langId: number) {
  await api(`/api/users/me/languages/${langId}`, { method: "DELETE" });
  refreshPages();
}
