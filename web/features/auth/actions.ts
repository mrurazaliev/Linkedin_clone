"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError, TOKEN_COOKIE } from "@/shared/api/server";
import type { AuthResponse, FormState } from "@/shared/api/types";

// keep the JWT in an httpOnly cookie (page scripts can't read it), for as long as the token lives
async function saveToken(token: string) {
  const { exp } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: exp - Math.floor(Date.now() / 1000),
  });
}

// API errors become form errors, with what was typed (never the password) so the form can show it again
function formError(error: unknown, formData: FormData): FormState {
  if (!(error instanceof ApiError)) throw error;
  const values: Record<string, string> = {};
  for (const [key, value] of formData) if (key !== "password" && typeof value === "string") values[key] = value;
  return { message: error.message, errors: error.errors, values };
}

// only our own pages: "/profile/2" yes, "//evil.site" or "https://..." no
function safeNext(next: FormDataEntryValue | null) {
  const path = String(next ?? "");
  return path.startsWith("/") && !path.startsWith("//") ? path : "/feed";
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  try {
    const data = await api<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: { email: formData.get("email"), password: formData.get("password") },
    });
    await saveToken(data.token);
  } catch (error) {
    return formError(error, formData);
  }
  redirect(safeNext(formData.get("next")));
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
    await saveToken(data.token);
  } catch (error) {
    return formError(error, formData);
  }
  redirect("/feed");
}

export async function logout() {
  (await cookies()).delete(TOKEN_COOKIE);
  redirect("/login");
}
