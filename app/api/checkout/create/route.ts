import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const productId = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID?.trim();
  const storeId = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID?.trim();

  if (!productId || !storeId) {
    return NextResponse.json(
      {
        error: "Missing Lemon Squeezy env vars. Set NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID and NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID."
      },
      { status: 500 }
    );
  }

  const origin = request.nextUrl.origin;
  const successUrl = `${origin}/purchase/success`;
  const checkoutUrl = new URL(`https://app.lemonsqueezy.com/checkout/buy/${productId}`);
  checkoutUrl.searchParams.set("embed", "1");
  checkoutUrl.searchParams.set("media", "0");
  checkoutUrl.searchParams.set("logo", "0");
  checkoutUrl.searchParams.set("checkout[success_url]", successUrl);
  checkoutUrl.searchParams.set("checkout[custom][store_id]", storeId);
  checkoutUrl.searchParams.set("checkout[custom][product]", "accessibility-dev-checker");

  return NextResponse.json({
    checkoutUrl: checkoutUrl.toString()
  });
}
