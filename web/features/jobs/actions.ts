"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";
import type { FormState } from "@/shared/api/types";
import { applySchema, checkForm } from "@/shared/lib/schemas";

export async function applyToJob(jobId: number, _: FormState, formData: FormData): Promise<FormState> {
  const field = (name: string) => String(formData.get(name) ?? "");
  const values = {
    fullName: field("fullName"), email: field("email"), phone: field("phone"), coverLetter: field("coverLetter"),
    resumeName: field("resumeName"),
  };
  const body = { ...values, resumeUrl: field("resumeUrl") };
  const invalid = checkForm(applySchema, body, values);
  if (invalid) return invalid;
  try {
    await api(`/api/jobs/${jobId}/apply`, { method: "POST", body });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return { message: error.message, errors: error.errors, values };
  }
  revalidatePath("/jobs", "layout");
  return null;
}

export async function toggleSaveJob(jobId: number) {
  const result = await api<{ saved: boolean }>(`/api/jobs/${jobId}/save`, { method: "POST" });
  revalidatePath("/jobs", "layout");
  return result.saved;
}
