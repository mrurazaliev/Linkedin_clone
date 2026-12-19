"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/shared/api/server";
import type { FormState } from "@/shared/api/types";
import { LANG_COOKIE } from "@/shared/lib/i18n";
import { REFRESH_COOKIE } from "@/shared/api/tokens";
import { checkForm, passwordSchema } from "@/shared/lib/schemas";

export async function setLanguage(formData: FormData) {
  const lang = formData.get("lang") === "ru" ? "ru" : "en";
  (await cookies()).set({ name: LANG_COOKIE, value: lang, path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}

export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  const body = {
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    refreshToken: (await cookies()).get(REFRESH_COOKIE)?.value ?? "",
  };
  const invalid = checkForm(passwordSchema, body);
  if (invalid) return invalid;
  try {
    await api("/api/auth/password", { method: "PUT", body });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return { message: error.message, errors: error.errors };
  }
  return { message: "Password changed" };
}

export async function signOutEverywhere() {
  await api("/api/auth/sessions", { method: "DELETE" });
  redirect("/logout");
}
