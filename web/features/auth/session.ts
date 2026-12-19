import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/shared/api/server";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/shared/api/tokens";
import type { Me } from "@/shared/api/types";

const loadUser = cache(async (): Promise<Me | null> => {
  const store = await cookies();
  if (!store.get(ACCESS_COOKIE) && !store.get(REFRESH_COOKIE)) return null;
  try {
    return await api<Me>("/api/auth/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

export async function getUser() {
  return loadUser();
}

export async function requireUser() {
  const user = await loadUser();
  if (!user) redirect("/logout");
  return user;
}

export async function endSession() {
  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  if (refreshToken) await api("/api/auth/logout", { method: "POST", body: { refreshToken } }).catch(() => {});
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}
