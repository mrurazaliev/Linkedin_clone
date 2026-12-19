export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

export type TokenPair = { accessToken: string; refreshToken: string };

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

export function tokenCookies(pair: TokenPair) {
  const now = Math.floor(Date.now() / 1000);
  return [
    { ...base, name: ACCESS_COOKIE, value: pair.accessToken, maxAge: Math.max(10, tokenExpiry(pair.accessToken) - now - 30) },
    { ...base, name: REFRESH_COOKIE, value: pair.refreshToken, maxAge: tokenExpiry(pair.refreshToken) - now },
  ];
}
