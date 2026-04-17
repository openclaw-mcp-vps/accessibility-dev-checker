import { NextResponse } from "next/server";
import { buildCheckoutUrl, createCheckoutSession } from "@/lib/lemon-squeezy";

export const runtime = "nodejs";

export async function POST() {
  try {
    const { sessionId, signature } = await createCheckoutSession();
    const url = buildCheckoutUrl(sessionId, signature);
    return NextResponse.json({ url });
  } catch (error) {
    console.error("checkout link error", error);
    return NextResponse.json({ error: "Unable to create checkout." }, { status: 500 });
  }
}
