import { NextResponse, type NextRequest } from "next/server";
import { endSession } from "@/features/auth";

// GET /logout: revoke the refresh token, drop both cookies and go to /login.
// The "Sign out" link comes here, and so does requireUser() when the API says the session is no good
// (the user is gone after npm run seed); going straight to /login would loop,
// because proxy.ts sends anyone with a live token back to /feed.
export async function GET(request: NextRequest) {
  await endSession();
  return NextResponse.redirect(new URL("/login", request.url));
}
