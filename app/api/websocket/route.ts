import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const wantsUpgrade = request.headers.get("upgrade")?.toLowerCase() === "websocket";

  if (!wantsUpgrade) {
    return NextResponse.json({
      endpoint: "/api/websocket",
      status: "ready",
      note: "Use this endpoint for websocket upgrade requests from IDE integrations.",
      fallback: "POST /api/analyze"
    });
  }

  return new NextResponse(
    "WebSocket upgrades are not available through this deployment target. Use POST /api/analyze for now.",
    {
      status: 426,
      headers: {
        "Content-Type": "text/plain",
        Connection: "Upgrade",
        Upgrade: "websocket"
      }
    }
  );
}
