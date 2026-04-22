import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_COOKIE_NAME,
  accessCookieOptions,
  createAccessToken
} from "@/lib/auth";
import { getPaidSession } from "@/lib/payment-store";

export const runtime = "nodejs";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const sessionId = request.nextUrl.searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.redirect(new URL("/pricing?session=missing", request.url));
  }

  const paidSession = await getPaidSession(sessionId);
  if (!paidSession) {
    return NextResponse.redirect(new URL("/pricing?session=pending", request.url));
  }

  const response = NextResponse.redirect(new URL("/dashboard?unlocked=1", request.url));
  response.cookies.set(
    ACCESS_COOKIE_NAME,
    createAccessToken(paidSession.customerEmail ?? paidSession.sessionId),
    accessCookieOptions()
  );

  return response;
}
