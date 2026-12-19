"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/shared/api/server";
import type { FormState } from "@/shared/api/types";
import { LANG_COOKIE } from "@/shared/lib/i18n";

// Settings → Language: a cookie for a year; every page is drawn again in that language
export async function setLanguage(formData: FormData) {
  const lang = formData.get("lang") === "ru" ? "ru" : "en";
  (await cookies()).set({ name: LANG_COOKIE, value: lang, path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}

// Settings → Change password. The fields are never sent back to the form
export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  try {
    await api("/api/auth/password", {
      method: "PUT",
      body: { currentPassword: formData.get("currentPassword"), newPassword: formData.get("newPassword") },
    });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return { message: error.message, errors: error.errors };
  }
  return { message: "Password changed" }; // no errors: the form shows it in green
}

// "Sign out of all sessions": no browser can get new tokens; this one goes through /logout to /login
export async function signOutEverywhere() {
  await api("/api/auth/sessions", { method: "DELETE" });
  redirect("/logout");
}
