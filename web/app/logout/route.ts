import { NextResponse, type NextRequest } from "next/server";
import { endSession } from "@/features/auth";

export async function GET(request: NextRequest) {
  await endSession();
  return NextResponse.redirect(new URL("/login", request.url));
}
