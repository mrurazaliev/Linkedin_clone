"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/shared/api/server";
import { tokenCookies } from "@/shared/api/tokens";
import type { AuthResponse, FormState } from "@/shared/api/types";
import { endSession } from "./session";

// keep both tokens in httpOnly cookies (page scripts can't read them)
async function saveTokens(data: AuthResponse) {
  const store = await cookies();
  for (const cookie of tokenCookies(data)) store.set(cookie);
}

// API errors become form errors, with what was typed (never the password) so the form can show it again
function formError(error: unknown, formData: FormData): FormState {
  if (!(error instanceof ApiError)) throw error;
  const values: Record<string, string> = {};
  for (const [key, value] of formData) if (key !== "password" && typeof value === "string") values[key] = value;
  return { message: error.message, errors: error.errors, values };
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  try {
    const data = await api<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: { email: formData.get("email"), password: formData.get("password") },
    });
    await saveTokens(data);
  } catch (error) {
    return formError(error, formData);
  }
  redirect("/feed");
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  try {
    const data = await api<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: {
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        password: formData.get("password"),
        headline: formData.get("headline"),
      },
    });
    await saveTokens(data);
  } catch (error) {
    return formError(error, formData);
  }
  redirect("/feed");
}

export async function logout() {
  await endSession();
  redirect("/login");
}
