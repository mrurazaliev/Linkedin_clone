import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE, tokenCookies, tokenExpiry, type TokenPair } from "@/shared/api/tokens";

const API = process.env.API_URL ?? "http://127.0.0.1:4000";
const AUTH_PAGES = ["/", "/login", "/register"];

async function refreshTokens(refreshToken: string): Promise<TokenPair | "dead" | null> {
  const res = await fetch(`${API}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
    cache: "no-store",
  }).catch(() => null);
  if (!res) return null;
  if (res.status === 401) return "dead";
  if (!res.ok) return null;
  return res.json();
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authPage = AUTH_PAGES.includes(pathname);
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;

  let loggedIn = Boolean(access && tokenExpiry(access) * 1000 > Date.now() + 10_000);
  let newCookies: ReturnType<typeof tokenCookies> = [];
  let dropCookies = false;

  if (!loggedIn && refresh) {
    const result = await refreshTokens(refresh);
    if (result === "dead") {
      dropCookies = true;
    } else if (result) {
      newCookies = tokenCookies(result);
      loggedIn = true;
    } else {
      loggedIn = true;
    }
  }

  for (const c of newCookies) request.cookies.set(c.name, c.value);
  if (dropCookies) {
    request.cookies.delete(ACCESS_COOKIE);
    request.cookies.delete(REFRESH_COOKIE);
  }

  let response: NextResponse;
  if (!loggedIn && !authPage) response = NextResponse.redirect(new URL("/login", request.url));
  else if (loggedIn && authPage) response = NextResponse.redirect(new URL("/feed", request.url));
  else response = NextResponse.next({ request: { headers: request.headers } });

  for (const c of newCookies) response.cookies.set(c);
  if (dropCookies) {
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
