export interface AccessibilityIssue {
  id: string;
  impact: "critical" | "serious" | "moderate" | "minor";
  help: string;
  description: string;
  selectors: string[];
}

export interface KeyboardIssue {
  id: string;
  severity: "high" | "medium" | "low";
  message: string;
  selector: string;
  recommendation: string;
}

export interface AriaIssue {
  id: string;
  severity: "high" | "medium" | "low";
  message: string;
  selector: string;
  recommendation: string;
}

export interface ScreenReaderResult {
  transcript: string[];
  focusOrder: string[];
  landmarks: string[];
}

export interface AccessibilityReport {
  source: string;
  generatedAt: string;
  summary: {
    score: number;
    violations: number;
    keyboardIssues: number;
    ariaIssues: number;
  };
  violations: AccessibilityIssue[];
  keyboard: KeyboardIssue[];
  aria: AriaIssue[];
  screenReader: ScreenReaderResult;
}
