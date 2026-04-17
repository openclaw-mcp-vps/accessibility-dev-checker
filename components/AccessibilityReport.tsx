"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalysisResponse } from "@/lib/accessibility-engine";

export function AccessibilityReport({ report }: { report: AnalysisResponse | null }) {
  if (!report) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Accessibility report</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-[#9da7b3]">Run an analysis to see issues, fixes, and announced output.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Accessibility report</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-md bg-[#0d1117] p-3">
            <p className="text-xs text-[#9da7b3]">Violations</p>
            <p className="text-2xl font-semibold text-[#f85149]">{report.violations.length}</p>
          </div>
          <div className="rounded-md bg-[#0d1117] p-3">
            <p className="text-xs text-[#9da7b3]">Keyboard blockers</p>
            <p className="text-2xl font-semibold text-[#f5a524]">{report.keyboardIssues.length}</p>
          </div>
          <div className="rounded-md bg-[#0d1117] p-3">
            <p className="text-xs text-[#9da7b3]">ARIA warnings</p>
            <p className="text-2xl font-semibold text-[#79c0ff]">{report.ariaWarnings.length}</p>
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold">Top issues</h3>
          <ul className="space-y-2 text-sm">
            {report.violations.slice(0, 8).map((issue) => (
              <li key={issue.id} className="rounded-md border border-[#2b3542] bg-[#0d1117] p-3">
                <p className="font-medium">{issue.help}</p>
                <p className="text-[#9da7b3]">{issue.description}</p>
                <p className="mt-1 text-xs text-[#9da7b3]">Impacted nodes: {issue.nodes}</p>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold">Keyboard navigation checks</h3>
          <ul className="space-y-2 text-sm">
            {report.keyboardIssues.length === 0 && <li className="text-[#9da7b3]">No keyboard blockers detected.</li>}
            {report.keyboardIssues.map((issue) => (
              <li key={issue.selector} className="rounded-md border border-[#2b3542] bg-[#0d1117] p-3">
                <p className="font-medium">{issue.message}</p>
                <p className="text-xs text-[#9da7b3]">{issue.selector}</p>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
