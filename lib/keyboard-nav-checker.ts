import * as cheerio from "cheerio";
import type { AnyNode } from "domhandler";
import { AccessibilityIssue, KeyboardPathStep } from "@/lib/types";

const focusableSelector =
  "a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type='hidden']), select:not([disabled]), [tabindex]";

type CheerioNode = cheerio.Cheerio<AnyNode>;

const describeNode = (node: CheerioNode): string => {
  const role = node.attr("role");
  const text = node.text().replace(/\s+/g, " ").trim();
  const label = node.attr("aria-label") ?? text;
  const id = node.attr("id");
  const rawNode = node.get(0) as { tagName?: string } | undefined;
  const tag = rawNode?.tagName ?? "element";
  const name = label || node.attr("title") || node.attr("name") || tag;

  if (id) {
    return `${name} (#${id})`;
  }

  return `${name} (${tag})`;
};

export interface KeyboardNavCheckResult {
  issues: AccessibilityIssue[];
  keyboardPath: KeyboardPathStep[];
}

export const checkKeyboardNavigation = (html: string): KeyboardNavCheckResult => {
  const $ = cheerio.load(html);
  const issues: AccessibilityIssue[] = [];
  const path: KeyboardPathStep[] = [];

  const focusableNodes = $(focusableSelector)
    .toArray()
    .map((node) => $(node))
    .filter((node) => {
      const ariaHidden = node.parents("[aria-hidden='true']").length > 0;
      const tabindex = Number(node.attr("tabindex") ?? "0");
      return !ariaHidden && tabindex >= 0;
    });

  focusableNodes.forEach((node, index) => {
    const tabindex = Number(node.attr("tabindex") ?? "0");
    if (tabindex > 0) {
      issues.push({
        id: `keyboard-tabindex-${index + 1}`,
        rule: "tabindex-positive",
        severity: "moderate",
        selector: (node.get(0) as { tagName?: string } | undefined)?.tagName ?? "element",
        message: "Positive tabindex can create unpredictable keyboard order.",
        recommendation: "Use natural DOM order and tabindex=\"0\" only when required.",
        source: "keyboard"
      });
    }

    const next = focusableNodes[index + 1];
    if (!next) return;

    path.push({
      id: `tab-step-${index + 1}`,
      from: describeNode(node),
      to: describeNode(next),
      key: "Tab",
      description: `Focus moves from ${describeNode(node)} to ${describeNode(next)}.`
    });
  });

  const hasSkipLink = $("a[href^='#']").toArray().some((node) => {
    const text = $(node).text().toLowerCase();
    return text.includes("skip");
  });

  if (!hasSkipLink) {
    issues.push({
      id: "keyboard-skip-link",
      rule: "skip-link",
      severity: "serious",
      selector: "a[href^='#']",
      message: "No skip link found for keyboard users.",
      recommendation:
        "Add a visible-on-focus 'Skip to main content' link as the first focusable element.",
      source: "keyboard"
    });
  }

  if ($("main").length === 0 && $("[role='main']").length === 0) {
    issues.push({
      id: "keyboard-main-landmark",
      rule: "main-landmark",
      severity: "moderate",
      selector: "main",
      message: "Main landmark is missing.",
      recommendation: "Wrap primary page content in <main> so assistive tech can jump directly to it.",
      source: "keyboard"
    });
  }

  if (focusableNodes.length === 0) {
    issues.push({
      id: "keyboard-no-focusable",
      rule: "no-focusable-controls",
      severity: "serious",
      selector: "body",
      message: "No focusable elements found.",
      recommendation: "Ensure interactive controls are keyboard reachable.",
      source: "keyboard"
    });
  }

  return {
    issues,
    keyboardPath: path.slice(0, 30)
  };
};
