import { roles } from "aria-query";

export type AriaWarning = {
  selector: string;
  message: string;
};

const globalAriaAttributes = new Set([
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
  "aria-hidden",
  "aria-live",
  "aria-expanded",
  "aria-controls",
  "aria-current",
  "aria-pressed",
  "aria-checked",
  "aria-selected",
  "aria-invalid"
]);

const knownRoles = new Set<string>(Array.from(roles.keys()) as string[]);

export function validateAriaAttributes(
  elements: Array<{ selector: string; role: string | null; ariaAttributes: string[] }>
): AriaWarning[] {
  const warnings: AriaWarning[] = [];

  for (const element of elements) {
    for (const attribute of element.ariaAttributes) {
      if (!globalAriaAttributes.has(attribute)) {
        warnings.push({
          selector: element.selector,
          message: `Unsupported ARIA attribute \"${attribute}\".`
        });
      }
    }

    if (element.role && !knownRoles.has(element.role)) {
      warnings.push({
        selector: element.selector,
        message: `Unknown ARIA role \"${element.role}\".`
      });
    }
  }

  return warnings;
}
