import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { markCheckoutPaid } from "@/lib/lemon-squeezy";

export const runtime = "nodejs";

function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
  if (!secret) return false;

  const digest = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const digestBuffer = Buffer.from(digest, "utf8");
  const signatureBuffer = Buffer.from(signature, "utf8");
  if (digestBuffer.length !== signatureBuffer.length) return false;
  return crypto.timingSafeEqual(digestBuffer, signatureBuffer);
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-signature") || "";

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      meta?: { event_name?: string };
      data?: { attributes?: { custom_data?: { session_id?: string } } };
    };

    const isOrderEvent = payload.meta?.event_name === "order_created";
    const sessionId = payload.data?.attributes?.custom_data?.session_id;

    if (isOrderEvent && sessionId) {
      await markCheckoutPaid(sessionId);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("lemon webhook error", error);
    return NextResponse.json({ error: "Webhook parse failure." }, { status: 400 });
  }
}
