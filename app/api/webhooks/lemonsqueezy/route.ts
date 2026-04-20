import { NextRequest, NextResponse } from "next/server";
import { markOrderPaid, verifyLemonSignature } from "@/lib/paywall-store";

const successfulEvents = new Set([
  "order_created",
  "subscription_created",
  "subscription_updated",
  "subscription_payment_success"
]);

const revokeEvents = new Set(["subscription_cancelled", "subscription_expired", "order_refunded"]);

interface LemonPayload {
  meta?: {
    event_name?: string;
  };
  data?: {
    id?: string;
    attributes?: {
      status?: string;
      user_email?: string;
      customer_email?: string;
    };
  };
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  if (!verifyLemonSignature(rawBody, signature)) {
    return NextResponse.json({ received: false, error: "Invalid signature." }, { status: 401 });
  }

  let payload: LemonPayload;
  try {
    payload = JSON.parse(rawBody) as LemonPayload;
  } catch {
    return NextResponse.json({ received: false, error: "Invalid JSON." }, { status: 400 });
  }

  const eventName = payload.meta?.event_name ?? "unknown";
  const orderId = payload.data?.id;
  const email = payload.data?.attributes?.user_email ?? payload.data?.attributes?.customer_email;

  if (!orderId) {
    return NextResponse.json({ received: true, ignored: true, reason: "Missing order id." });
  }

  if (successfulEvents.has(eventName)) {
    const status = payload.data?.attributes?.status?.toLowerCase();
    if (status && ["refunded", "cancelled", "expired"].includes(status)) {
      await markOrderPaid(orderId, "refunded", email);
    } else {
      await markOrderPaid(orderId, "paid", email);
    }
  }

  if (revokeEvents.has(eventName)) {
    await markOrderPaid(orderId, "refunded", email);
  }

  return NextResponse.json({ received: true });
}
