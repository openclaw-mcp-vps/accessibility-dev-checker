import { NextRequest, NextResponse } from "next/server";
import { analyzeAccessibility } from "@/lib/accessibility-engine";
import { ACCESS_COOKIE_NAME, hasPaidAccess } from "@/lib/auth";

export const runtime = "nodejs";

interface AnalyzeBody {
  markup?: unknown;
  source?: unknown;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const cookieToken = request.cookies.get(ACCESS_COOKIE_NAME)?.value ?? null;
  const hasAccess = hasPaidAccess(request.headers, cookieToken);

  if (!hasAccess) {
    return NextResponse.json(
      {
        error: "Payment required. Purchase access to run analysis."
      },
      { status: 402 }
    );
  }

  let body: AnalyzeBody;
  try {
    body = (await request.json()) as AnalyzeBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const markup = typeof body.markup === "string" ? body.markup : "";
  const source = typeof body.source === "string" ? body.source : "api";

  if (!markup.trim()) {
    return NextResponse.json({ error: "Request must include non-empty markup." }, { status: 400 });
  }

  try {
    const report = await analyzeAccessibility({ markup, source });
    return NextResponse.json(report);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis engine failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
