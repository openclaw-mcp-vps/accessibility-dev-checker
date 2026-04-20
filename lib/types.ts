export type IssueSeverity = "critical" | "serious" | "moderate" | "minor";

export interface AccessibilityIssue {
  id: string;
  rule: string;
  severity: IssueSeverity;
  message: string;
  selector: string;
  recommendation: string;
  source: "axe" | "aria" | "keyboard";
}

export interface ScreenReaderAnnouncement {
  id: string;
  selector: string;
  text: string;
  reason: string;
}

export interface KeyboardPathStep {
  id: string;
  from: string;
  to: string;
  key: "Tab" | "Shift+Tab";
  description: string;
}

export interface AnalysisSummary {
  score: number;
  totalIssues: number;
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
}

export interface AccessibilityAnalysisResult {
  summary: AnalysisSummary;
  issues: AccessibilityIssue[];
  announcements: ScreenReaderAnnouncement[];
  keyboardPath: KeyboardPathStep[];
  analyzedAt: string;
}
