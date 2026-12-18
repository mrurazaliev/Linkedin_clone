import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/shared/api/server";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/shared/api/tokens";
import type { Me } from "@/shared/api/types";

// cache(): the header and the page share one /api/auth/me call per request
const loadUser = cache(async (): Promise<Me | null> => {
  const store = await cookies();
  // no cookies at all: a guest. (Only a refresh cookie means proxy.ts couldn't reach the API:
  // then api() below shows "Can't reach the API" instead of logging the user out.)
  if (!store.get(ACCESS_COOKIE) && !store.get(REFRESH_COOKIE)) return null;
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

// logout: the API forgets the refresh token (so it can't make new tokens), then both cookies go.
// If the API is down the cookies still go: the user is logged out of this browser either way.
export async function endSession() {
  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  if (refreshToken) await api("/api/auth/logout", { method: "POST", body: { refreshToken } }).catch(() => {});
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}
