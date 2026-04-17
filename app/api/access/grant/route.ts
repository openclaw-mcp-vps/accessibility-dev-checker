import { NextResponse } from "next/server";
import { consumePaidSession, markCheckoutPaid, verifySignedSessionToken } from "@/lib/lemon-squeezy";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { sid?: string; sig?: string };
    const sid = payload.sid || "";
    const sig = payload.sig || "";

    if (!sid || !sig || !verifySignedSessionToken(sid, sig)) {
      return NextResponse.json({ error: "Invalid purchase verification token." }, { status: 403 });
    }

    // Fallback for local testing if webhook not configured.
    if (process.env.NODE_ENV !== "production") {
      await markCheckoutPaid(sid);
    }

    const granted = await consumePaidSession(sid);
    if (!granted) {
      return NextResponse.json({ error: "Purchase not yet confirmed." }, { status: 402 });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set("adc_access", "granted", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/"
    });

    return response;
  } catch (error) {
    console.error("grant access error", error);
    return NextResponse.json({ error: "Unable to verify purchase." }, { status: 500 });
  }
}
