import axeCore from "axe-core";
import { JSDOM } from "jsdom";
import { validateAria } from "@/lib/aria-validator";
import { checkKeyboardNavigation } from "@/lib/keyboard-nav-checker";
import { simulateScreenReaderOutput } from "@/lib/screen-reader-simulator";
import { AccessibilityAnalysisResult, AccessibilityIssue, IssueSeverity } from "@/lib/types";

interface AxeViolation {
  id: string;
  impact?: IssueSeverity;
  description: string;
  help: string;
  nodes: Array<{
    target: string[];
    failureSummary?: string;
  }>;
}

const severityWeight: Record<IssueSeverity, number> = {
  critical: 25,
  serious: 12,
  moderate: 6,
  minor: 2
};

const normalizeSeverity = (impact?: string): IssueSeverity => {
  if (impact === "critical" || impact === "serious" || impact === "moderate" || impact === "minor") {
    return impact;
  }
  return "moderate";
};

const mapAxeViolations = (violations: AxeViolation[]): AccessibilityIssue[] => {
  const issues: AccessibilityIssue[] = [];

  violations.forEach((violation, violationIndex) => {
    violation.nodes.forEach((node, nodeIndex) => {
      issues.push({
        id: `axe-${violation.id}-${violationIndex + 1}-${nodeIndex + 1}`,
        rule: violation.id,
        severity: normalizeSeverity(violation.impact),
        selector: node.target.join(" ") || "unknown",
        message: node.failureSummary || violation.description,
        recommendation: violation.help,
        source: "axe"
      });
    });
  });

  return issues;
};

const summarize = (issues: AccessibilityIssue[]) => {
  const counts = issues.reduce(
    (acc, issue) => {
      acc[issue.severity] += 1;
      return acc;
    },
    { critical: 0, serious: 0, moderate: 0, minor: 0 }
  );

  const penalty = issues.reduce((sum, issue) => sum + severityWeight[issue.severity], 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));

  return {
    score,
    totalIssues: issues.length,
    critical: counts.critical,
    serious: counts.serious,
    moderate: counts.moderate,
    minor: counts.minor
  };
};

const runAxe = async (html: string): Promise<AccessibilityIssue[]> => {
  const dom = new JSDOM(html, { runScripts: "outside-only" });

  // Inject axe runtime into jsdom for server-side scanning.
  dom.window.eval(axeCore.source);

  const axe = (dom.window as unknown as { axe: typeof axeCore }).axe;
  const result = await axe.run(dom.window.document, {
    runOnly: {
      type: "tag",
      values: ["wcag2a", "wcag2aa", "best-practice"]
    }
  });

  return mapAxeViolations(result.violations as unknown as AxeViolation[]);
};

export const analyzeAccessibility = async (html: string): Promise<AccessibilityAnalysisResult> => {
  const axeIssues = await runAxe(html);
  const ariaIssues = validateAria(html);
  const keyboard = checkKeyboardNavigation(html);
  const announcements = simulateScreenReaderOutput(html);

  const issues = [...axeIssues, ...ariaIssues, ...keyboard.issues]
    .sort((a, b) => severityWeight[b.severity] - severityWeight[a.severity])
    .slice(0, 120);

  return {
    summary: summarize(issues),
    issues,
    announcements,
    keyboardPath: keyboard.keyboardPath,
    analyzedAt: new Date().toISOString()
  };
};
