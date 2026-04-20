import { NextRequest, NextResponse } from "next/server";
import {
  createAccessToken,
  isOrderEligible,
  markOrderPaid,
  setAccessCookieHeader
} from "@/lib/paywall-store";

interface ActivationPayload {
  orderId?: string;
}

export async function POST(request: NextRequest) {
  let payload: ActivationPayload;

  try {
    payload = (await request.json()) as ActivationPayload;
  } catch {
    return NextResponse.json({ granted: false, message: "Invalid activation payload." }, { status: 400 });
  }

  const orderId = payload.orderId?.trim();
  if (!orderId) {
    return NextResponse.json({ granted: false, message: "Order ID is required." }, { status: 400 });
  }

  if (process.env.NODE_ENV !== "production" && orderId.toLowerCase().startsWith("dev-")) {
    await markOrderPaid(orderId, "test");
  }

  const eligible = await isOrderEligible(orderId);
  if (!eligible) {
    return NextResponse.json(
      {
        granted: false,
        message: "Order has not been confirmed yet. Wait for webhook delivery and retry."
      },
      { status: 202 }
    );
  }

  const token = createAccessToken(orderId);
  const response = NextResponse.json({ granted: true, message: "Access granted." });
  response.headers.set("Set-Cookie", setAccessCookieHeader(token));

  return response;
}
