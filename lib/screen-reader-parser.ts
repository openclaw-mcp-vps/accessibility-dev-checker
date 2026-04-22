import { elementRoles } from "aria-query";
import type { ScreenReaderResult } from "@/lib/accessibility-types";

const LANDMARK_ROLES = new Set([
  "banner",
  "navigation",
  "main",
  "contentinfo",
  "search",
  "region",
  "complementary",
  "form"
]);

type ElementRoleConcept = {
  name: string;
  attributes?: Array<{ name: string; value?: string }>;
};

const ELEMENT_ROLE_ENTRIES = Array.from(elementRoles.entries()) as unknown as Array<
  [ElementRoleConcept, Set<string>]
>;

function getImplicitRole(element: Element): string | null {
  const tagName = element.tagName.toLowerCase();

  for (const [schema, mappedRoles] of ELEMENT_ROLE_ENTRIES) {
    if (schema.name !== tagName) {
      continue;
    }

    const attributes = schema.attributes ?? [];
    const matches = attributes.every((attribute) => {
      const currentValue = element.getAttribute(attribute.name);
      if (attribute.value === undefined) {
        return currentValue !== null;
      }

      return currentValue === attribute.value;
    });

    if (matches) {
      const [firstRole] = Array.from(mappedRoles);
      return firstRole ?? null;
    }
  }

  return null;
}

function isHidden(element: Element): boolean {
  if (element.hasAttribute("hidden")) {
    return true;
  }

  if (element.getAttribute("aria-hidden") === "true") {
    return true;
  }

  const style = element.getAttribute("style")?.toLowerCase() ?? "";
  return style.includes("display:none") || style.includes("visibility:hidden");
}

function getAccessibleName(element: Element): string {
  const tag = element.tagName.toLowerCase();

  const ariaLabel = element.getAttribute("aria-label")?.trim();
  if (ariaLabel) {
    return ariaLabel;
  }

  const labelledBy = element.getAttribute("aria-labelledby");
  if (labelledBy) {
    const parts = labelledBy
      .split(/\s+/)
      .map((id) => element.ownerDocument.getElementById(id)?.textContent?.trim())
      .filter(Boolean) as string[];

    if (parts.length > 0) {
      return parts.join(" ");
    }
  }

  if (tag === "img") {
    const alt = element.getAttribute("alt")?.trim();
    if (alt) {
      return alt;
    }
  }

  if (tag === "input") {
    const inputId = element.getAttribute("id");
    let explicitLabel: string | null = null;
    if (inputId) {
      const linkedLabel = Array.from(
        element.ownerDocument.querySelectorAll("label")
      ).find((candidate) => candidate.getAttribute("for") === inputId);
      explicitLabel = linkedLabel?.textContent?.trim() ?? null;
    }

    if (explicitLabel) {
      return explicitLabel;
    }

    const placeholder = element.getAttribute("placeholder")?.trim();
    if (placeholder) {
      return placeholder;
    }
  }

  const title = element.getAttribute("title")?.trim();
  if (title) {
    return title;
  }

  return element.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

function describeElement(element: Element): string | null {
  if (isHidden(element)) {
    return null;
  }

  const role = element.getAttribute("role") ?? getImplicitRole(element);
  const name = getAccessibleName(element);
  const tag = element.tagName.toLowerCase();

  if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4" || tag === "h5" || tag === "h6") {
    const level = tag.slice(1);
    return `Heading level ${level}${name ? `: ${name}` : ""}`;
  }

  if (tag === "a") {
    return `Link${name ? `: ${name}` : " with no accessible name"}`;
  }

  if (tag === "button" || role === "button") {
    return `Button${name ? `: ${name}` : " with no accessible name"}`;
  }

  if (tag === "input") {
    const type = element.getAttribute("type") ?? "text";
    return `Input ${type}${name ? `: ${name}` : ""}`;
  }

  if (tag === "textarea") {
    return `Textarea${name ? `: ${name}` : ""}`;
  }

  if (tag === "select") {
    return `Select menu${name ? `: ${name}` : ""}`;
  }

  if (role) {
    return `${role}${name ? `: ${name}` : ""}`;
  }

  return null;
}

function collectFocusableElements(document: Document): Element[] {
  const candidates = Array.from(
    document.querySelectorAll(
      [
        "a[href]",
        "button",
        "input:not([type='hidden'])",
        "select",
        "textarea",
        "[tabindex]"
      ].join(",")
    )
  );

  return candidates.filter((element) => {
    if (isHidden(element)) {
      return false;
    }

    if ((element as HTMLInputElement).disabled) {
      return false;
    }

    const tabIndex = element.getAttribute("tabindex");
    if (tabIndex === "-1") {
      return false;
    }

    return true;
  });
}

export function parseScreenReaderOutput(document: Document): ScreenReaderResult {
  const transcript: string[] = [];
  const landmarks: string[] = [];

  const announcedElements = Array.from(
    document.querySelectorAll(
      [
        "main",
        "header",
        "nav",
        "footer",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "a",
        "button",
        "input",
        "textarea",
        "select",
        "[role]"
      ].join(",")
    )
  );

  for (const element of announcedElements) {
    const role = element.getAttribute("role") ?? getImplicitRole(element);
    if (role && LANDMARK_ROLES.has(role)) {
      const label = getAccessibleName(element);
      landmarks.push(label ? `${role}: ${label}` : role);
    }

    const description = describeElement(element);
    if (description) {
      transcript.push(description);
    }
  }

  const focusOrder = collectFocusableElements(document).map((element, index) => {
    const description = describeElement(element);
    return description ? `${index + 1}. ${description}` : `${index + 1}. ${element.tagName.toLowerCase()}`;
  });

  return {
    transcript,
    focusOrder,
    landmarks: Array.from(new Set(landmarks))
  };
}
