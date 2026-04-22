import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { markSessionPaid } from "@/lib/payment-store";

export const runtime = "nodejs";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder");

export async function POST(request: NextRequest): Promise<NextResponse> {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not configured." },
      { status: 500 }
    );
  }

  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook signature verification failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const paidEventTypes = new Set([
    "checkout.session.completed",
    "checkout.session.async_payment_succeeded"
  ]);

  if (paidEventTypes.has(event.type)) {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.id && (session.payment_status === "paid" || session.status === "complete")) {
      await markSessionPaid(
        session.id,
        session.customer_details?.email ?? null,
        event.type
      );
    }
  }

  return NextResponse.json({ received: true });
}
