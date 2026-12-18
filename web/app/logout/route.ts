import { NextResponse, type NextRequest } from "next/server";
import { TOKEN_COOKIE } from "@/shared/api/server";

// GET /logout: drop the cookie and go to /login.
// requireUser() comes here when the API says the token is no good (expired, or the user is gone after npm run seed);
// going straight to /login would loop, because proxy.ts sends anyone with a cookie back to /feed.
export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.delete(TOKEN_COOKIE);
  return response;
}
