"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";
import type { FormState } from "@/shared/api/types";

// send the application: null when saved, or the errors to show in the modal ("You already applied" too)
export async function applyToJob(jobId: number, _: FormState, formData: FormData): Promise<FormState> {
  const values = { coverLetter: String(formData.get("coverLetter") ?? ""), cvUrl: String(formData.get("cvUrl") ?? "") };
  try {
    await api(`/api/jobs/${jobId}/apply`, { method: "POST", body: values });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return { message: error.message, errors: error.errors, values };
  }
  // the list and the job page both show "Applied" now
  revalidatePath("/jobs", "layout");
  return null;
}

// "Save" / "Saved": answers whether the job is saved now
export async function toggleSaveJob(jobId: number) {
  const result = await api<{ saved: boolean }>(`/api/jobs/${jobId}/save`, { method: "POST" });
  revalidatePath("/jobs", "layout");
  return result.saved;
}
