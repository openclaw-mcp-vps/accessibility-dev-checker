import { NextResponse } from "next/server";
import { getAccessFromCookies } from "@/lib/paywall-store";

export async function GET() {
  const access = await getAccessFromCookies();
  return NextResponse.json(access);
}
