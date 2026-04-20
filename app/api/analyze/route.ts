import { NextRequest, NextResponse } from "next/server";
import { analyzeAccessibility } from "@/lib/accessibility-engine";
import { getAccessFromCookies } from "@/lib/paywall-store";

export const runtime = "nodejs";

interface AnalyzePayload {
  html?: string;
  sourceUrl?: string;
}

export async function POST(request: NextRequest) {
  const access = await getAccessFromCookies();
  if (!access.hasAccess) {
    return NextResponse.json(
      {
        error: "Paid access required. Complete checkout to run analysis."
      },
      { status: 402 }
    );
  }

  let payload: AnalyzePayload;

  try {
    payload = (await request.json()) as AnalyzePayload;
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const html = payload.html?.trim();
  if (!html) {
    return NextResponse.json({ error: "Field `html` is required." }, { status: 400 });
  }

  if (html.length > 300_000) {
    return NextResponse.json({ error: "HTML payload exceeds 300KB limit." }, { status: 413 });
  }

  try {
    const result = await analyzeAccessibility(html);

    return NextResponse.json({
      ...result,
      sourceUrl: payload.sourceUrl ?? null
    });
  } catch {
    return NextResponse.json({ error: "Analyzer failed to process this payload." }, { status: 500 });
  }
}
