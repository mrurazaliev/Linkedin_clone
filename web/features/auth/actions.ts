"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/shared/api/server";
import { tokenCookies } from "@/shared/api/tokens";
import type { AuthResponse, FormState } from "@/shared/api/types";
import { checkForm, loginSchema, registerSchema } from "@/shared/lib/schemas";
import { endSession } from "./session";

async function saveTokens(data: AuthResponse) {
  const store = await cookies();
  for (const cookie of tokenCookies(data)) store.set(cookie);
}

function formError(error: unknown, formData: FormData): FormState {
  if (!(error instanceof ApiError)) throw error;
  return { message: error.message, errors: error.errors, values: typed(formData) };
}

function typed(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) if (key !== "password" && typeof value === "string") values[key] = value;
  return values;
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const body = { email: formData.get("email"), password: formData.get("password") };
  const invalid = checkForm(loginSchema, body, typed(formData));
  if (invalid) return invalid;
  try {
    const data = await api<AuthResponse>("/api/auth/login", { method: "POST", body });
    await saveTokens(data);
  } catch (error) {
    return formError(error, formData);
  }
  redirect("/feed");
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const body = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
    headline: formData.get("headline"),
  };
  const invalid = checkForm(registerSchema, body, typed(formData));
  if (invalid) return invalid;
  try {
    const data = await api<AuthResponse>("/api/auth/register", { method: "POST", body });
    await saveTokens(data);
  } catch (error) {
    return formError(error, formData);
  }
  redirect("/onboarding");
}

export async function logout() {
  await endSession();
  redirect("/login");
}
