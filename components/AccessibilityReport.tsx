import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { AccessibilityAnalysisResult, AccessibilityIssue } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AccessibilityReportProps {
  result: AccessibilityAnalysisResult;
}

const severityVariant = (severity: AccessibilityIssue["severity"]) => {
  switch (severity) {
    case "critical":
    case "serious":
      return "destructive" as const;
    case "moderate":
      return "muted" as const;
    default:
      return "success" as const;
  }
};

export const AccessibilityReport = ({ result }: AccessibilityReportProps) => {
  const { summary } = result;

  return (
    <section className="space-y-4" aria-live="polite">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>Accessibility score</CardDescription>
            <CardTitle className="text-3xl text-cyan-300">{summary.score}/100</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total issues</CardDescription>
            <CardTitle className="text-3xl">{summary.totalIssues}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Critical + serious</CardDescription>
            <CardTitle className="flex items-center gap-2 text-3xl text-red-300">
              <ShieldAlert className="h-6 w-6" />
              {summary.critical + summary.serious}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Minor improvements</CardDescription>
            <CardTitle className="flex items-center gap-2 text-3xl text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
              {summary.minor}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Actionable Issues</CardTitle>
          <CardDescription>
            Prioritized by severity. Fix critical and serious findings before release.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result.issues.length === 0 ? (
            <div className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-4 text-emerald-200">
              No issues found. Your markup passed axe, ARIA, and keyboard path checks.
            </div>
          ) : (
            <div className="space-y-3">
              {result.issues.map((issue) => (
                <article key={issue.id} className="rounded-lg border border-slate-800 bg-[#0d1626] p-4">
                  <header className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge variant={severityVariant(issue.severity)}>{issue.severity.toUpperCase()}</Badge>
                    <Badge variant="muted">{issue.source}</Badge>
                    <Badge variant="muted">{issue.rule}</Badge>
                  </header>
                  <h4 className="flex items-start gap-2 text-sm font-semibold text-slate-100">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    {issue.message}
                  </h4>
                  <p className="mt-2 text-xs text-slate-400">
                    Selector: <code>{issue.selector}</code>
                  </p>
                  <p className="mt-2 text-sm text-slate-300">{issue.recommendation}</p>
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};
