"use client";

import type { AccessibilityReport as AccessibilityReportType } from "@/lib/accessibility-types";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";

function impactToBadge(impact: string): "critical" | "serious" | "moderate" | "default" {
  if (impact === "critical") {
    return "critical";
  }

  if (impact === "serious") {
    return "serious";
  }

  if (impact === "moderate") {
    return "moderate";
  }

  return "default";
}

export function AccessibilityReport({
  report
}: {
  report: AccessibilityReportType;
}): React.ReactElement {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Accessibility Report</CardTitle>
        <CardDescription>
          Score {report.summary.score}/100 · {report.summary.violations} WCAG violations ·{" "}
          {report.summary.keyboardIssues} keyboard issues · {report.summary.ariaIssues} ARIA issues
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-[#9ba7b4]">
            WCAG Violations
          </h4>
          {report.violations.length === 0 ? (
            <p className="text-sm text-[#8ddfba]">No WCAG violations detected in this snapshot.</p>
          ) : (
            <div className="space-y-3">
              {report.violations.slice(0, 6).map((violation) => (
                <div
                  className="rounded-lg border border-[#2d394c] bg-[#111925] p-3"
                  key={`${violation.id}-${violation.selectors.join("-")}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-[#e6edf3]">{violation.help}</p>
                    <Badge variant={impactToBadge(violation.impact)}>{violation.impact}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-[#9ba7b4]">{violation.description}</p>
                  {violation.selectors.length > 0 ? (
                    <p className="mt-2 font-mono-ui text-xs text-[#8cb4ff]">
                      {violation.selectors.slice(0, 2).join(" • ")}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-[#9ba7b4]">
            Keyboard Navigation
          </h4>
          {report.keyboard.length === 0 ? (
            <p className="text-sm text-[#8ddfba]">No keyboard navigation blockers detected.</p>
          ) : (
            <div className="space-y-2 text-sm text-[#c6d2e2]">
              {report.keyboard.slice(0, 5).map((issue, index) => (
                <div className="rounded-lg border border-[#2d394c] bg-[#111925] p-3" key={`${issue.id}-${index}`}>
                  <p className="font-medium">{issue.message}</p>
                  <p className="mt-1 text-[#9ba7b4]">{issue.recommendation}</p>
                  <p className="mt-1 font-mono-ui text-xs text-[#8cb4ff]">{issue.selector}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-[#9ba7b4]">
            ARIA Integrity
          </h4>
          {report.aria.length === 0 ? (
            <p className="text-sm text-[#8ddfba]">ARIA attributes and roles look valid.</p>
          ) : (
            <div className="space-y-2 text-sm text-[#c6d2e2]">
              {report.aria.slice(0, 5).map((issue, index) => (
                <div className="rounded-lg border border-[#2d394c] bg-[#111925] p-3" key={`${issue.id}-${index}`}>
                  <p className="font-medium">{issue.message}</p>
                  <p className="mt-1 text-[#9ba7b4]">{issue.recommendation}</p>
                  <p className="mt-1 font-mono-ui text-xs text-[#8cb4ff]">{issue.selector}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
