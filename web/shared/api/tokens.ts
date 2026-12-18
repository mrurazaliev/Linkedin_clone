// The two login cookies (docs/tz.md → «Токены»). httpOnly, so page scripts can't read them.
// access_token  = short JWT (15 min), sent to the API as "Authorization: Bearer ..." by api()
// refresh_token = long JWT (7 days), used only by proxy.ts to get a new pair from /api/auth/refresh
// No next/headers here: proxy.ts imports this file too.
export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

export type TokenPair = { accessToken: string; refreshToken: string };

// seconds since 1970 when the JWT runs out, read without checking the signature (the API checks that)
export function tokenExpiry(token: string): number {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === "number" ? exp : 0;
  } catch {
    return 0;
  }
}

const base = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };

// both cookies for a new pair. The access cookie goes away 30 s before its JWT does,
// so proxy.ts gets a new one in time instead of sending an expired token to the API.
export function tokenCookies(pair: TokenPair) {
  const now = Math.floor(Date.now() / 1000);
  return [
    { ...base, name: ACCESS_COOKIE, value: pair.accessToken, maxAge: Math.max(10, tokenExpiry(pair.accessToken) - now - 30) },
    { ...base, name: REFRESH_COOKIE, value: pair.refreshToken, maxAge: tokenExpiry(pair.refreshToken) - now },
  ];
}
