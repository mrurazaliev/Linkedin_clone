import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError, TOKEN_COOKIE } from "@/shared/api/server";
import type { Me } from "@/shared/api/types";

// cache(): the header and the page share one /api/auth/me call per request
const loadUser = cache(async (): Promise<Me | null> => {
  if (!(await cookies()).get(TOKEN_COOKIE)) return null;
  try {
    return await api<Me>("/api/auth/me");
  } catch (error) {
    // 401 = the token is old or the user is gone (npm run seed): logged out. Anything else is a real error
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

export async function getUser() {
  return loadUser();
}

// for every (main) page: the user, or off to /login (through /logout, which clears a dead cookie)
export async function requireUser() {
  const user = await loadUser();
  if (!user) redirect("/logout");
  return user;
}
