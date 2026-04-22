import type { IncomingMessage, Server as HttpServer } from "node:http";
import { parse } from "node:url";
import type { NextApiRequest, NextApiResponse } from "next";
import { WebSocketServer, type WebSocket } from "ws";
import { analyzeAccessibility } from "@/lib/accessibility-engine";
import { verifyAccessToken } from "@/lib/auth";

export const config = {
  api: {
    bodyParser: false
  }
};

interface ExtendedServer extends HttpServer {
  accessibilityWss?: WebSocketServer;
  accessibilityWssInitialized?: boolean;
}

interface AnalyzeMessage {
  type: "analyze";
  markup: string;
  source?: string;
}

function sendMessage(socket: WebSocket, payload: unknown): void {
  socket.send(JSON.stringify(payload));
}

function isAnalyzeMessage(payload: unknown): payload is AnalyzeMessage {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  const value = payload as Partial<AnalyzeMessage>;
  return value.type === "analyze" && typeof value.markup === "string";
}

function handleConnection(socket: WebSocket): void {
  sendMessage(socket, {
    type: "ready",
    message: "WebSocket connection established"
  });

  socket.on("message", async (raw) => {
    try {
      const payload = JSON.parse(raw.toString()) as unknown;
      if (!isAnalyzeMessage(payload)) {
        sendMessage(socket, {
          type: "error",
          message: "Expected { type: 'analyze', markup: string }."
        });
        return;
      }

      const report = await analyzeAccessibility({
        markup: payload.markup,
        source: payload.source ?? "websocket"
      });

      sendMessage(socket, {
        type: "report",
        report
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to process payload";
      sendMessage(socket, {
        type: "error",
        message
      });
    }
  });
}

function authorizeUpgrade(request: IncomingMessage): boolean {
  const parsed = parse(request.url ?? "", true);
  const token = typeof parsed.query.token === "string" ? parsed.query.token : null;
  return Boolean(verifyAccessToken(token));
}

export default function handler(
  _request: NextApiRequest,
  response: NextApiResponse
): void {
  if (!response.socket) {
    response.status(500).json({ status: "error", message: "Socket server unavailable" });
    return;
  }

  const server = (response.socket as unknown as { server: ExtendedServer }).server;

  if (!server.accessibilityWss) {
    server.accessibilityWss = new WebSocketServer({ noServer: true });
  }

  if (!server.accessibilityWssInitialized) {
    server.accessibilityWssInitialized = true;

    server.on("upgrade", (request, socket, head) => {
      const parsed = parse(request.url ?? "", true);
      if (parsed.pathname !== "/api/websocket") {
        return;
      }

      if (!authorizeUpgrade(request)) {
        socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
        socket.destroy();
        return;
      }

      server.accessibilityWss?.handleUpgrade(request, socket, head, (client) => {
        server.accessibilityWss?.emit("connection", client, request);
      });
    });

    server.accessibilityWss.on("connection", (socket) => {
      handleConnection(socket);
    });
  }

  response.status(200).json({
    status: "ok",
    websocketPath: "/api/websocket?token=YOUR_TOKEN",
    clients: server.accessibilityWss.clients.size
  });
}
