import { NextResponse } from "next/server";
import { analyzeAccessibility } from "@/lib/accessibility-engine";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { html?: string };

    if (!payload.html || typeof payload.html !== "string") {
      return NextResponse.json({ error: "Missing html string." }, { status: 400 });
    }

    const report = await analyzeAccessibility(payload.html);
    return NextResponse.json(report);
  } catch (error) {
    console.error("analyze route error", error);
    return NextResponse.json({ error: "Accessibility analysis failed." }, { status: 500 });
  }
}
