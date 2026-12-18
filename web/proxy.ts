import { NextResponse, type NextRequest } from "next/server";

const TOKEN_COOKIE = "token";
const AUTH_PAGES = ["/login", "/register"];

// Runs before every page. Only checks that the cookie is there; the API checks the token itself
// (an old token gives 401 and requireUser() sends the user to /login).
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasToken = request.cookies.has(TOKEN_COOKIE);
  const authPage = AUTH_PAGES.includes(pathname);

  // a guest on a protected page: to /login, and back here after signing in
  if (!hasToken && !authPage) {
    const url = new URL("/login", request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  // already signed in: no need for the login page
  if (hasToken && authPage) return NextResponse.redirect(new URL("/feed", request.url));
  return NextResponse.next();
}

// every page except Next.js files and static files (favicon, images)
export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
