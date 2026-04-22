import { aria, roles } from "aria-query";
import axe from "axe-core";
import { JSDOM } from "jsdom";
import type {
  AccessibilityIssue,
  AccessibilityReport,
  AriaIssue,
  KeyboardIssue
} from "@/lib/accessibility-types";
import { parseScreenReaderOutput } from "@/lib/screen-reader-parser";

const VALID_ARIA_ATTRIBUTES: Set<string> = new Set(
  Array.from(aria.keys() as Iterable<string>)
);
const VALID_ROLES: Set<string> = new Set(
  Array.from(roles.keys() as Iterable<string>)
);

interface AnalyzeInput {
  markup: string;
  source?: string;
}

function normalizeMarkup(markup: string): string {
  const trimmed = markup.trim();
  if (trimmed.startsWith("<!doctype") || trimmed.startsWith("<html")) {
    return trimmed;
  }

  return `<!doctype html><html><body>${trimmed}</body></html>`;
}

function mapImpact(impact?: string | null): AccessibilityIssue["impact"] {
  if (
    impact === "critical" ||
    impact === "serious" ||
    impact === "moderate" ||
    impact === "minor"
  ) {
    return impact;
  }

  return "minor";
}

function selectorForElement(element: Element): string {
  const id = element.getAttribute("id");
  if (id) {
    return `#${id}`;
  }

  const className = element.getAttribute("class")?.trim();
  if (className) {
    return `${element.tagName.toLowerCase()}.${className.split(/\s+/).join(".")}`;
  }

  return element.tagName.toLowerCase();
}

function isNativeFocusable(element: Element): boolean {
  const tag = element.tagName.toLowerCase();
  if (tag === "button" || tag === "select" || tag === "textarea") {
    return true;
  }

  if (tag === "input" && element.getAttribute("type") !== "hidden") {
    return true;
  }

  if (tag === "a" && element.hasAttribute("href")) {
    return true;
  }

  return false;
}

function getKeyboardIssues(document: Document): KeyboardIssue[] {
  const issues: KeyboardIssue[] = [];

  const clickHandlers = Array.from(document.querySelectorAll("[onclick]"));
  for (const element of clickHandlers) {
    if (isNativeFocusable(element)) {
      continue;
    }

    if (!element.hasAttribute("tabindex")) {
      issues.push({
        id: "click-without-focus",
        severity: "high",
        selector: selectorForElement(element),
        message: "Element has click behavior but cannot be focused via keyboard.",
        recommendation:
          "Use a semantic button or add tabindex=0 and keyboard event handling for Enter/Space."
      });
    }
  }

  const roleCandidates = Array.from(document.querySelectorAll("[role]"));
  for (const element of roleCandidates) {
    const role = element.getAttribute("role");
    if (!role) {
      continue;
    }

    const needsFocus = [
      "button",
      "link",
      "checkbox",
      "menuitem",
      "option",
      "radio",
      "switch",
      "tab"
    ].includes(role);

    if (!needsFocus || isNativeFocusable(element)) {
      continue;
    }

    const tabindex = element.getAttribute("tabindex");
    if (tabindex === null || tabindex === "-1") {
      issues.push({
        id: "interactive-role-not-focusable",
        severity: "high",
        selector: selectorForElement(element),
        message: `role="${role}" is present but the element is not keyboard focusable.`,
        recommendation: "Add tabindex=0 and keyboard handlers, or replace with semantic native element."
      });
    }
  }

  const customTabOrder = Array.from(document.querySelectorAll("[tabindex]"));
  for (const element of customTabOrder) {
    const value = Number(element.getAttribute("tabindex"));
    if (Number.isNaN(value) || value <= 0) {
      continue;
    }

    issues.push({
      id: "positive-tabindex",
      severity: "medium",
      selector: selectorForElement(element),
      message: "Positive tabindex creates a non-natural tab order that confuses keyboard users.",
      recommendation: "Use tabindex=0 or rely on natural DOM order instead of positive tabindex."
    });
  }

  return issues;
}

function getAriaIssues(document: Document): AriaIssue[] {
  const issues: AriaIssue[] = [];
  const allElements = Array.from(document.querySelectorAll("*"));

  for (const element of allElements) {
    for (const name of element.getAttributeNames()) {
      if (!name.startsWith("aria-")) {
        continue;
      }

      if (!VALID_ARIA_ATTRIBUTES.has(name)) {
        issues.push({
          id: "invalid-aria-attribute",
          severity: "medium",
          selector: selectorForElement(element),
          message: `${name} is not a valid ARIA attribute.`,
          recommendation:
            "Remove this attribute or replace it with a valid ARIA attribute from the spec."
        });
      }
    }

    const role = element.getAttribute("role");
    if (role && !VALID_ROLES.has(role)) {
      issues.push({
        id: "invalid-role",
        severity: "high",
        selector: selectorForElement(element),
        message: `role="${role}" is not a valid ARIA role.`,
        recommendation: "Use one of the valid ARIA roles, or remove the role attribute."
      });
    }

    if (role === "img") {
      const hasName = Boolean(
        element.getAttribute("aria-label") ||
          element.getAttribute("aria-labelledby") ||
          element.textContent?.trim()
      );

      if (!hasName) {
        issues.push({
          id: "role-img-no-name",
          severity: "high",
          selector: selectorForElement(element),
          message: "role=img element has no accessible name.",
          recommendation:
            "Provide aria-label, aria-labelledby, or meaningful text for screen reader output."
        });
      }
    }
  }

  return issues;
}

function calculateScore(
  violations: AccessibilityIssue[],
  keyboardIssues: KeyboardIssue[],
  ariaIssues: AriaIssue[]
): number {
  const penalty = violations.reduce((sum, violation) => {
    switch (violation.impact) {
      case "critical":
        return sum + 28;
      case "serious":
        return sum + 18;
      case "moderate":
        return sum + 10;
      default:
        return sum + 5;
    }
  }, 0);

  const keyboardPenalty = keyboardIssues.length * 7;
  const ariaPenalty = ariaIssues.length * 6;
  return Math.max(0, 100 - penalty - keyboardPenalty - ariaPenalty);
}

export async function analyzeAccessibility({
  markup,
  source = "unknown"
}: AnalyzeInput): Promise<AccessibilityReport> {
  const dom = new JSDOM(normalizeMarkup(markup), {
    runScripts: "dangerously",
    resources: "usable",
    url: "https://accessibility-dev-checker.local"
  });

  const { window } = dom;
  (window as unknown as { eval: (code: string) => void }).eval(axe.source);

  const axeRunner = (window as unknown as { axe: typeof axe }).axe;
  const axeResult = await axeRunner.run(window.document, {
    runOnly: {
      type: "tag",
      values: ["wcag2a", "wcag2aa", "best-practice"]
    }
  });

  const violations: AccessibilityIssue[] = axeResult.violations.map((violation) => ({
    id: violation.id,
    impact: mapImpact(violation.impact),
    help: violation.help,
    description: violation.description,
    selectors: violation.nodes
      .map((node) => node.target[0])
      .filter((target): target is string => Boolean(target))
  }));

  const keyboardIssues = getKeyboardIssues(window.document);
  const ariaIssues = getAriaIssues(window.document);
  const screenReader = parseScreenReaderOutput(window.document);

  const report: AccessibilityReport = {
    source,
    generatedAt: new Date().toISOString(),
    summary: {
      score: calculateScore(violations, keyboardIssues, ariaIssues),
      violations: violations.length,
      keyboardIssues: keyboardIssues.length,
      ariaIssues: ariaIssues.length
    },
    violations,
    keyboard: keyboardIssues,
    aria: ariaIssues,
    screenReader
  };

  window.close();

  return report;
}
