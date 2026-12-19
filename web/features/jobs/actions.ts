"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";
import type { FormState } from "@/shared/api/types";
import { applySchema, checkForm } from "@/shared/lib/schemas";

// send the application from the job page's form: null when sent, or the errors to show under the fields
// ("You already applied" too). The resume comes as a data URL in a hidden field, with its file name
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
    // the file itself isn't sent back (it can be 2 MB): the form keeps it on its own
    return { message: error.message, errors: error.errors, values };
  }
  // the list, the job and its page all show "Applied" now
  revalidatePath("/jobs", "layout");
  return null;
}

// "Save" / "Saved": answers whether the job is saved now
export async function toggleSaveJob(jobId: number) {
  const result = await api<{ saved: boolean }>(`/api/jobs/${jobId}/save`, { method: "POST" });
  revalidatePath("/jobs", "layout");
  return result.saved;
}
