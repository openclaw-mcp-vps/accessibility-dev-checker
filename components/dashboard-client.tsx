"use client";

import { useEffect, useMemo, useState } from "react";
import { AccessibilityReport } from "@/components/AccessibilityReport";
import { ScreenReaderSimulator } from "@/components/ScreenReaderSimulator";
import { Button } from "@/components/ui/button";
import type { AnalysisResponse } from "@/lib/accessibility-engine";

const demoHtml = `<main>
  <h1>Checkout</h1>
  <button>Submit order</button>
  <div role="button" tabindex="-1">Unreachable custom action</div>
  <a href="#" aria-label="Open legal terms">Terms</a>
</main>`;

export function DashboardClient() {
  const [html, setHtml] = useState(demoHtml);
  const [report, setReport] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const websocketHint = useMemo(() => "ws://localhost:3000/api/websocket", []);

  useEffect(() => {
    void fetch("/api/websocket");
  }, []);

  async function runAnalysis() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ html })
      });

      if (!response.ok) {
        throw new Error("Accessibility analysis failed.");
      }

      const data = (await response.json()) as AnalysisResponse;
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected analysis error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <label htmlFor="html-input" className="text-sm font-semibold">
          HTML input
        </label>
        <textarea
          id="html-input"
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          className="h-[28rem] w-full rounded-md border border-[#2b3542] bg-[#0d1117] p-3 text-sm outline-none ring-[#2f81f7] focus:ring"
          aria-label="HTML input"
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={runAnalysis} disabled={loading}>
            {loading ? "Analyzing..." : "Analyze accessibility"}
          </Button>
          <p className="text-xs text-[#9da7b3]">IDE live stream endpoint: {websocketHint}</p>
        </div>
        {error && <p className="text-sm text-[#f85149]">{error}</p>}
      </div>

      <div className="space-y-6">
        <AccessibilityReport report={report} />
        <ScreenReaderSimulator announcements={report?.announcements ?? []} />
      </div>
    </section>
  );
}
