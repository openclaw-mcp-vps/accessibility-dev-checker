import axe from "axe-core";
import puppeteer from "puppeteer";
import { validateAriaAttributes, type AriaWarning } from "@/lib/aria-validator";
import { buildAnnouncement } from "@/lib/screen-reader-simulator";

export type Violation = {
  id: string;
  help: string;
  description: string;
  nodes: number;
};

export type KeyboardIssue = {
  selector: string;
  message: string;
};

export type AnalysisResponse = {
  violations: Violation[];
  keyboardIssues: KeyboardIssue[];
  ariaWarnings: AriaWarning[];
  announcements: string[];
  analyzedAt: string;
};

export async function analyzeAccessibility(html: string): Promise<AnalysisResponse> {
  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "domcontentloaded" });

    await page.addScriptTag({ content: axe.source });

    const axeResults = await page.evaluate(async () => {
      // @ts-expect-error axe is injected into the browser context.
      return window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] }
      });
    });

    const keyboardIssues = await page.evaluate(() => {
      const focusable = Array.from(
        document.querySelectorAll<HTMLElement>(
          "a[href], button, input, select, textarea, [tabindex], [role='button'], [role='link']"
        )
      );

      return focusable
        .filter((el) => !el.hasAttribute("disabled"))
        .flatMap((el) => {
          const issues: { selector: string; message: string }[] = [];
          const tabIndexAttr = el.getAttribute("tabindex");
          const tabIndex = tabIndexAttr === null ? null : Number(tabIndexAttr);

          if (tabIndex !== null && tabIndex < 0 && !el.hasAttribute("aria-hidden")) {
            issues.push({ selector: getSelector(el), message: "Interactive element is removed from tab order." });
          }

          const hasVisibleName = (el.getAttribute("aria-label") || el.textContent || "").trim().length > 0;
          if (!hasVisibleName) {
            issues.push({ selector: getSelector(el), message: "Interactive element has no accessible name." });
          }

          return issues;
        });

      function getSelector(el: Element): string {
        if (el.id) return `#${el.id}`;
        const classes = Array.from(el.classList).slice(0, 2).join(".");
        return classes ? `${el.tagName.toLowerCase()}.${classes}` : el.tagName.toLowerCase();
      }
    });

    const ariaMetadata = await page.evaluate(() => {
      const candidates = Array.from(document.querySelectorAll<HTMLElement>("[role], [aria-label], [aria-labelledby], [aria-hidden], [aria-live], [aria-expanded], [aria-controls], [aria-current], [aria-pressed], [aria-checked], [aria-selected], [aria-invalid], [aria-description]"));

      return candidates.map((el) => {
        const ariaAttributes = el
          .getAttributeNames()
          .filter((name) => name.startsWith("aria-"))
          .sort();

        const selector = el.id ? `#${el.id}` : el.tagName.toLowerCase();

        return {
          selector,
          role: el.getAttribute("role"),
          ariaAttributes
        };
      });
    });

    const focusSequence = await page.evaluate(() => {
      const focusable = Array.from(
        document.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex], [role='button'], [role='link']")
      ).filter((el) => {
        if (el.hasAttribute("disabled") || el.getAttribute("aria-hidden") === "true") return false;
        const style = window.getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden";
      });

      return focusable.map((el) => {
        const role =
          el.getAttribute("role") ||
          (el.tagName.toLowerCase() === "a" ? "link" : el.tagName.toLowerCase() === "button" ? "button" : "control");
        const label =
          el.getAttribute("aria-label") ||
          (el.getAttribute("aria-labelledby")
            ? document.getElementById(el.getAttribute("aria-labelledby") || "")?.textContent || ""
            : el.textContent || el.getAttribute("value") || "");

        const state: string[] = [];
        if (el.getAttribute("aria-expanded")) state.push(`expanded ${el.getAttribute("aria-expanded")}`);
        if (el.getAttribute("aria-checked")) state.push(`checked ${el.getAttribute("aria-checked")}`);
        if (el.getAttribute("aria-selected")) state.push(`selected ${el.getAttribute("aria-selected")}`);

        return { label: label.trim(), role, state: state.join(", ") };
      });
    });

    const violations: Violation[] = axeResults.violations.map((violation: axe.Result) => ({
      id: violation.id,
      help: violation.help,
      description: violation.description,
      nodes: violation.nodes.length
    }));

    const announcements = focusSequence.map((entry) => buildAnnouncement(entry.label, entry.role, entry.state || undefined));
    const ariaWarnings = validateAriaAttributes(ariaMetadata);

    return {
      violations,
      keyboardIssues,
      ariaWarnings,
      announcements,
      analyzedAt: new Date().toISOString()
    };
  } finally {
    await browser.close();
  }
}
