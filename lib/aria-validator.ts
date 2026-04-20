import * as cheerio from "cheerio";
import type { AnyNode } from "domhandler";
import { AccessibilityIssue } from "@/lib/types";

type CheerioNode = cheerio.Cheerio<AnyNode>;

const accessibleName = (el: CheerioNode, $: cheerio.CheerioAPI): string => {
  const ariaLabel = el.attr("aria-label")?.trim();
  if (ariaLabel) return ariaLabel;

  const labelledBy = el.attr("aria-labelledby")?.trim();
  if (labelledBy) {
    return labelledBy
      .split(/\s+/)
      .map((id) => $(`#${id}`).text().trim())
      .filter(Boolean)
      .join(" ")
      .trim();
  }

  const text = el.text().trim();
  if (text) return text;

  const title = el.attr("title")?.trim();
  return title ?? "";
};

const pushIssue = (
  issues: AccessibilityIssue[],
  issue: Omit<AccessibilityIssue, "id" | "source">
): void => {
  issues.push({
    ...issue,
    id: `${issue.rule}-${issues.length + 1}`,
    source: "aria"
  });
};

export const validateAria = (html: string): AccessibilityIssue[] => {
  const $ = cheerio.load(html);
  const issues: AccessibilityIssue[] = [];

  $("img").each((_, element) => {
    const img = $(element);
    const alt = img.attr("alt");
    if (typeof alt !== "string") {
      pushIssue(issues, {
        rule: "img-alt",
        severity: "serious",
        selector: "img",
        message: "Image is missing alternative text.",
        recommendation:
          "Add a descriptive alt attribute. Use alt=\"\" for decorative images."
      });
    }
  });

  $("button, [role='button'], a, input, select, textarea").each((_, element) => {
    const node = $(element);
    const name = accessibleName(node, $);
    const hasValue = Boolean(node.attr("value")?.trim());
    const inputType = node.attr("type")?.toLowerCase();
    const isHiddenInput = inputType === "hidden";

    if (!isHiddenInput && !name && !hasValue) {
      const selector = (element as { tagName?: string }).tagName ?? "element";
      pushIssue(issues, {
        rule: "interactive-name",
        severity: "critical",
        selector,
        message: "Interactive element does not have an accessible name.",
        recommendation:
          "Add visible text, aria-label, aria-labelledby, title, or value so screen readers can announce it."
      });
    }
  });

  $("[role]").each((_, element) => {
    const node = $(element);
    const role = node.attr("role")?.trim();
    if (!role) return;

    if (role === "switch" && node.attr("aria-checked") === undefined) {
      pushIssue(issues, {
        rule: "switch-aria-checked",
        severity: "serious",
        selector: `[role='${role}']`,
        message: "Switch role element is missing aria-checked.",
        recommendation:
          "Set aria-checked to true or false and update it as the switch state changes."
      });
    }

    if (role === "dialog" && node.attr("aria-modal") === undefined) {
      pushIssue(issues, {
        rule: "dialog-aria-modal",
        severity: "moderate",
        selector: `[role='${role}']`,
        message: "Dialog does not declare aria-modal.",
        recommendation:
          "Set aria-modal=\"true\" and ensure focus is trapped inside the dialog."
      });
    }
  });

  $("[aria-hidden='true'] a, [aria-hidden='true'] button, [aria-hidden='true'] input, [aria-hidden='true'] [tabindex]").each(
    (_, element) => {
      const selector = (element as { tagName?: string }).tagName ?? "element";
      pushIssue(issues, {
        rule: "aria-hidden-focusable",
        severity: "critical",
        selector,
        message: "Focusable content is inside an aria-hidden container.",
        recommendation:
          "Remove aria-hidden from interactive ancestors or make the descendants unfocusable."
      });
    }
  );

  return issues;
};
