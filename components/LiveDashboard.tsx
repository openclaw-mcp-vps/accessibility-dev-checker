"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AccessibilityReport } from "@/lib/accessibility-types";
import { AccessibilityReport as AccessibilityReportPanel } from "@/components/AccessibilityReport";
import { ScreenReaderSimulator } from "@/components/ScreenReaderSimulator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";

const DEFAULT_MARKUP = `<main>
  <a href="#content">Skip to content</a>
  <nav aria-label="Primary">
    <a href="/">Home</a>
    <a href="/pricing">Pricing</a>
  </nav>
  <section id="content">
    <h1>Checkout</h1>
    <form>
      <label for="email">Work Email</label>
      <input id="email" type="email" required />
      <div role="button" tabindex="0" aria-label="Apply promo">Apply</div>
      <button type="submit">Complete purchase</button>
    </form>
  </section>
</main>`;

export function LiveDashboard({
  websocketToken
}: {
  websocketToken: string;
}): React.ReactElement {
  const [markup, setMarkup] = useState(DEFAULT_MARKUP);
  const [report, setReport] = useState<AccessibilityReport | null>(null);
  const [connection, setConnection] = useState<"connecting" | "connected" | "disconnected">(
    "connecting"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const latestMarkupRef = useRef(markup);

  useEffect(() => {
    latestMarkupRef.current = markup;
  }, [markup]);

  const socketUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return "";
    }

    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    return `${protocol}://${window.location.host}/api/websocket?token=${encodeURIComponent(websocketToken)}`;
  }, [websocketToken]);

  const analyzeViaHttp = useCallback(
    async (source: string): Promise<void> => {
      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "content-type": "application/json"
          },
          body: JSON.stringify({ markup, source })
        });

        if (!response.ok) {
          throw new Error(`HTTP analysis failed (${response.status})`);
        }

        const payload = (await response.json()) as AccessibilityReport;
        setReport(payload);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to analyze markup.";
        setErrorMessage(message);
      }
    },
    [markup]
  );

  useEffect(() => {
    if (!socketUrl) {
      return;
    }

    setConnection("connecting");
    const socket = new WebSocket(socketUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      setConnection("connected");
      setErrorMessage(null);
      socket.send(
        JSON.stringify({
          type: "analyze",
          source: "dashboard-initial",
          markup: latestMarkupRef.current
        })
      );
    };

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data as string) as
          | { type: "report"; report: AccessibilityReport }
          | { type: "error"; message: string };

        if (payload.type === "report") {
          setReport(payload.report);
          return;
        }

        if (payload.type === "error") {
          setErrorMessage(payload.message);
        }
      } catch {
        setErrorMessage("Received malformed WebSocket payload.");
      }
    };

    socket.onclose = () => {
      setConnection("disconnected");
    };

    socket.onerror = () => {
      setConnection("disconnected");
      setErrorMessage("WebSocket unavailable. Falling back to API analysis.");
    };

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [socketUrl]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const socket = socketRef.current;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "analyze",
            source: "dashboard-realtime",
            markup
          })
        );
      } else {
        void analyzeViaHttp("dashboard-realtime-http-fallback");
      }
    }, 500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [markup, analyzeViaHttp]);

  const handleManualRun = (): void => {
    const socket = socketRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: "analyze",
          source: "dashboard-manual",
          markup
        })
      );
      return;
    }

    void analyzeViaHttp("dashboard-manual");
  };

  const handleCopyToken = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(websocketToken);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setErrorMessage("Clipboard access is blocked in this browser.");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Live Accessibility Session</CardTitle>
            <CardDescription>
              Paste rendered HTML/JSX and get screen reader + keyboard analysis in under a second.
            </CardDescription>
          </div>
          <Badge variant={connection === "connected" ? "success" : "default"}>
            {connection === "connected" ? "WebSocket Live" : "Fallback Mode"}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            className="font-mono-ui min-h-[260px] w-full rounded-lg border border-[#31435b] bg-[#0f1724] p-4 text-sm text-[#dce7f5] focus:border-[#2f81f7] focus:outline-none"
            onChange={(event) => setMarkup(event.target.value)}
            spellCheck={false}
            value={markup}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={handleManualRun}>Run Analysis</Button>
            <Button onClick={() => setMarkup(DEFAULT_MARKUP)} variant="secondary">
              Reset Sample
            </Button>
            {errorMessage ? <p className="text-sm text-[#fca5a5]">{errorMessage}</p> : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        {report ? (
          <>
            <AccessibilityReportPanel report={report} />
            <ScreenReaderSimulator result={report.screenReader} />
          </>
        ) : (
          <Card className="xl:col-span-2">
            <CardContent className="p-8 text-center text-[#9ba7b4]">
              Waiting for analysis results.
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>VS Code Extension Setup</CardTitle>
          <CardDescription>
            Use this token in the extension settings so analysis can run from your editor on file save.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-[#304259] bg-[#0f1724] p-3">
            <p className="mb-2 text-xs uppercase tracking-wide text-[#9ba7b4]">Access Token</p>
            <p className="font-mono-ui break-all text-sm text-[#c9ddff]">{websocketToken}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleCopyToken} variant="outline">
              {copied ? "Copied" : "Copy Token"}
            </Button>
          </div>
          <pre className="font-mono-ui overflow-x-auto rounded-lg border border-[#304259] bg-[#0f1724] p-3 text-xs text-[#c9ddff]">
{`{
  "accessibilityDevChecker.serverUrl": "wss://YOUR_DOMAIN/api/websocket",
  "accessibilityDevChecker.accessToken": "${websocketToken}"
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
