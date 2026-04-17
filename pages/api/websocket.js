const { WebSocketServer } = require("ws");

function buildRealtimeReport(html) {
  const issues = [];
  if (!html.includes("aria-label") && !html.includes("aria-labelledby")) {
    issues.push("No explicit accessible names detected for custom controls.");
  }
  if (html.includes("tabindex=\"-1\"")) {
    issues.push("Element removed from tab order via tabindex=-1.");
  }

  return {
    timestamp: new Date().toISOString(),
    issues,
    message: issues.length ? "Accessibility regressions detected." : "No obvious keyboard or naming blockers detected."
  };
}

export default function handler(req, res) {
  if (!res.socket.server.wss) {
    const wss = new WebSocketServer({ noServer: true });

    res.socket.server.on("upgrade", (request, socket, head) => {
      if (request.url !== "/api/websocket") {
        return;
      }

      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    });

    wss.on("connection", (socket) => {
      socket.send(JSON.stringify({ type: "ready", message: "Realtime accessibility engine connected." }));

      socket.on("message", (message) => {
        try {
          const payload = JSON.parse(message.toString());
          if (payload.type === "analyze" && typeof payload.html === "string") {
            const report = buildRealtimeReport(payload.html);
            socket.send(JSON.stringify({ type: "report", report }));
          }
        } catch {
          socket.send(JSON.stringify({ type: "error", message: "Malformed realtime payload." }));
        }
      });
    });

    res.socket.server.wss = wss;
  }

  res.status(200).json({ status: "websocket-server-ready" });
}
