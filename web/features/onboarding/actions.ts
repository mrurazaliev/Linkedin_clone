"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";
import type { FormState, Profile } from "@/shared/api/types";
import { checkForm, educationSchema, jobPreferencesSchema, recentJobSchema } from "@/shared/lib/schemas";
import { requireUser } from "@/features/auth";

// the form's text fields as a plain object: what we send and what we show again on an error
function formValues(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) if (typeof value === "string") values[key] = value;
  return values;
}

// "Frontend developer · Alif Tech" becomes the profile's headline, like LinkedIn fills it in after sign-up
async function setHeadline(headline: string) {
  const me = await requireUser();
  const profile = await api<Profile>(`/api/users/${me.id}`);
  await api("/api/users/me", {
    method: "PUT",
    body: {
      firstName: profile.firstName, lastName: profile.lastName, headline: headline.slice(0, 220),
      location: profile.location, about: profile.about, avatarUrl: profile.avatarUrl, coverUrl: profile.coverUrl,
    },
  });
}

// step 1, "What's your most recent job title?". A worker's answer becomes an experience that starts this month;
// a student's ("I'm a student") becomes an education. Both also set the headline.
export async function saveRecentRole(_: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const student = values.student === "on";
  const invalid = checkForm(student ? educationSchema : recentJobSchema, values, values);
  if (invalid) return invalid;

  try {
    if (student) {
      await api("/api/users/me/education", { method: "POST", body: { school: values.school, field: values.field, from: values.from, to: values.to } });
      await setHeadline(`${values.field} · ${values.school}`);
    } else {
      const now = new Date();
      const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      await api("/api/users/me/experience", { method: "POST", body: { title: values.title, company: values.company, from: thisMonth, to: "", description: "" } });
      await setHeadline(`${values.title} · ${values.company}`);
    }
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return { message: error.message, errors: error.errors, values };
  }
  revalidatePath("/", "layout");
  return null;
}

// step 2, "What kind of jobs are you interested in?" (and the profile's "Open to" window).
// The chips come as several fields with the same name. null = saved
export async function saveJobPreferences(_: FormState, formData: FormData): Promise<FormState> {
  const body = {
    titles: formData.getAll("titles").map(String),
    locations: formData.getAll("locations").map(String),
    remote: formData.get("remote") === "on",
  };
  const invalid = checkForm(jobPreferencesSchema, body);
  if (invalid) return invalid;
  try {
    await api("/api/users/me/job-preferences", { method: "PUT", body });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return { message: error.message, errors: error.errors };
  }
  revalidatePath("/", "layout");
  return null;
}
