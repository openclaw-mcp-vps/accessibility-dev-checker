import * as cheerio from "cheerio";
import type { AnyNode } from "domhandler";
import { ScreenReaderAnnouncement } from "@/lib/types";

type CheerioNode = cheerio.Cheerio<AnyNode>;

const roleLabel = (tag: string, role?: string): string => {
  if (role) return role;

  switch (tag) {
    case "a":
      return "link";
    case "button":
      return "button";
    case "input":
      return "input";
    case "select":
      return "combobox";
    case "textarea":
      return "text area";
    case "h1":
    case "h2":
    case "h3":
    case "h4":
    case "h5":
    case "h6":
      return "heading";
    case "nav":
      return "navigation landmark";
    case "main":
      return "main landmark";
    default:
      return "element";
  }
};

const deriveName = (node: CheerioNode, $: cheerio.CheerioAPI): string => {
  const ariaLabel = node.attr("aria-label")?.trim();
  if (ariaLabel) return ariaLabel;

  const labelledBy = node.attr("aria-labelledby")?.trim();
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => $(`#${id}`).text().trim())
      .join(" ")
      .trim();
    if (text) return text;
  }

  const text = node.text().replace(/\s+/g, " ").trim();
  if (text) return text;

  const placeholder = node.attr("placeholder")?.trim();
  if (placeholder) return placeholder;

  const title = node.attr("title")?.trim();
  return title || "Unnamed";
};

const describeState = (node: CheerioNode): string[] => {
  const states: string[] = [];
  const checked = node.attr("aria-checked");
  if (checked === "true") states.push("checked");
  if (checked === "false") states.push("not checked");

  if (node.attr("disabled") !== undefined || node.attr("aria-disabled") === "true") {
    states.push("disabled");
  }

  if (node.attr("required") !== undefined || node.attr("aria-required") === "true") {
    states.push("required");
  }

  const expanded = node.attr("aria-expanded");
  if (expanded === "true") states.push("expanded");
  if (expanded === "false") states.push("collapsed");

  return states;
};

export const simulateScreenReaderOutput = (html: string): ScreenReaderAnnouncement[] => {
  const $ = cheerio.load(html);
  const focusTargets = $(
    "h1,h2,h3,h4,h5,h6,main,nav,button,a[href],input,select,textarea,[role],[aria-live]"
  )
    .toArray()
    .map((element) => $(element))
    .filter((node) => node.parents("[aria-hidden='true']").length === 0)
    .slice(0, 60);

  return focusTargets.map((node, index) => {
    const element = node.get(0) as { tagName?: string } | undefined;
    const tag = element?.tagName ?? "element";
    const role = roleLabel(tag, node.attr("role")?.trim());
    const name = deriveName(node, $);
    const states = describeState(node).join(", ");
    const level = tag.startsWith("h") ? `level ${tag.replace("h", "")}` : "";
    const live = node.attr("aria-live");

    const parts = [name, role, level, states].filter(Boolean);
    const line = parts.join(", ");

    return {
      id: `announcement-${index + 1}`,
      selector: tag,
      reason: live ? `Announced as ${live} live region update.` : "Read during virtual cursor traversal.",
      text: line
    };
  });
};
