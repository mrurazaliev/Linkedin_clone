import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE, tokenCookies, tokenExpiry, type TokenPair } from "@/shared/api/tokens";

const API = process.env.API_URL ?? "http://127.0.0.1:4000";
// pages for guests: the landing page, sign in and join. A logged-in user goes on to /feed
const AUTH_PAGES = ["/", "/login", "/register"];

// Asks the API for a new pair. null = the API is down (keep the cookies, try on the next page),
// "dead" = the refresh token is expired, revoked or already used: the user is logged out.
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

// Runs before every page and server action.
// 1. The access token is missing or about to run out, but there is a refresh token: get a new pair,
//    so pages and server actions read the new access token through cookies().
// 2. Then the usual rules: a guest goes to /login, a logged-in user skips /login and /register.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authPage = AUTH_PAGES.includes(pathname);
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;

  // 10 s of margin, so the token doesn't expire on its way to the API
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
      loggedIn = true; // API down: the page will show its error, the user stays logged in
    }
  }

  // the new tokens go to this request (pages read them) and to the browser (next requests)
  for (const c of newCookies) request.cookies.set(c.name, c.value);
  if (dropCookies) {
    request.cookies.delete(ACCESS_COOKIE);
    request.cookies.delete(REFRESH_COOKIE);
  }

  let response: NextResponse;
  // a guest on a protected page: to /login (after signing in everyone starts at /feed)
  if (!loggedIn && !authPage) response = NextResponse.redirect(new URL("/login", request.url));
  // already signed in: no need for the login page
  else if (loggedIn && authPage) response = NextResponse.redirect(new URL("/feed", request.url));
  else response = NextResponse.next({ request: { headers: request.headers } });

  for (const c of newCookies) response.cookies.set(c);
  if (dropCookies) {
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
  }
  return response;
}

// every page except Next.js files and static files (favicon, images)
export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
